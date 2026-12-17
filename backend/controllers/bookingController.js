import mongoose from 'mongoose'
import { Booking } from '../models/Booking.js'
import { Bus } from '../models/Bus.js'
import { SeatReservation } from '../models/SeatReservation.js'
import { generateBookingQr, validateQrTokenPayload } from '../services/qrService.js'
import { ApiError } from '../utils/ApiError.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { generateBookingId, verifyQrSignature } from '../utils/crypto.js'
import { buildPaginationMeta, parsePagination } from '../utils/pagination.js'

function getValidSeatSet(totalSeats) {
  const cols = ['A', 'B', 'C', 'D']
  const set = new Set()
  const rows = Math.ceil(totalSeats / 4)
  let count = 0
  for (let r = 1; r <= rows; r += 1) {
    for (const c of cols) {
      if (count < totalSeats) {
        set.add(`${r}${c}`)
        count += 1
      }
    }
  }
  return set
}

function todayUTCISO() {
  return new Date().toISOString().slice(0, 10)
}

export const createBooking = asyncHandler(async (req, res) => {
  const { busId, travelDate, seats, passengers } = req.body

  if (!mongoose.Types.ObjectId.isValid(busId)) {
    throw new ApiError(400, 'Invalid bus identifier.')
  }

  // Allow today or future travel dates (with 1-day timezone grace window)
  const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
  if (travelDate < yesterday) {
    throw new ApiError(400, 'Cannot book seats for a past travel date.')
  }

  const bus = await Bus.findOne({ _id: busId, isActive: true })
  if (!bus) {
    throw new ApiError(404, 'Selected bus schedule was not found or is inactive.')
  }

  const normalizedSeats = Array.from(new Set(seats.map((s) => s.toUpperCase().trim())))
  if (normalizedSeats.length !== seats.length) {
    throw new ApiError(400, 'Duplicate seat numbers in request.')
  }

  const validSeats = getValidSeatSet(bus.totalSeats)
  const invalidSeat = normalizedSeats.find((s) => !validSeats.has(s))
  if (invalidSeat) {
    throw new ApiError(400, `Seat ${invalidSeat} does not exist on this coach.`)
  }

  // Authoritative backend pricing — never trust prices/totals from client payload
  const unitPrice = Number(bus.price)
  const totalAmount = normalizedSeats.length * unitPrice

  const pendingBookingObjectId = new mongoose.Types.ObjectId()
  const bookingId = generateBookingId(travelDate)

  // Atomic seat locking using unique compound index (bus, travelDate, seatNumber)
  const reservationDocs = normalizedSeats.map((seatNumber) => ({
    bus: bus._id,
    travelDate,
    seatNumber,
    booking: pendingBookingObjectId,
    user: req.user._id,
  }))

  try {
    await SeatReservation.insertMany(reservationDocs, { ordered: true })
  } catch (err) {
    // Clean up any partial seat locks from this failed attempt
    await SeatReservation.deleteMany({ booking: pendingBookingObjectId })
    if (err.code === 11000) {
      throw new ApiError(
        409,
        'One or more selected seats have already been booked. Please refresh the seat map.',
      )
    }
    throw err
  }

  try {
    const qr = await generateBookingQr({
      bookingId,
      busId: bus._id,
      travelDate,
      seats: normalizedSeats,
    })

    const normalizedPassengers = (passengers || []).map((p) => ({
      seatNumber: p.seatNumber.toUpperCase().trim(),
      name: p.name.trim(),
      age: Number(p.age),
      gender: p.gender || 'Male',
    }))

    const booking = await Booking.create({
      _id: pendingBookingObjectId,
      bookingId,
      user: req.user._id,
      bus: bus._id,
      busSnapshot: {
        busNumber: bus.busNumber,
        operator: bus.operator,
        source: bus.source,
        destination: bus.destination,
        departureTime: bus.departureTime,
        arrivalTime: bus.arrivalTime,
        duration: bus.duration,
        busType: bus.busType,
      },
      travelDate,
      seats: normalizedSeats,
      passengers: normalizedPassengers,
      unitPrice,
      totalAmount,
      status: 'confirmed',
      ...qr,
    })

    res.status(201).json({
      success: true,
      booking,
    })
  } catch (err) {
    // Rollback seat reservations if booking persistence fails
    await SeatReservation.deleteMany({ booking: pendingBookingObjectId })
    throw err
  }
})

export const getMyBookings = asyncHandler(async (req, res) => {
  const { status } = req.query
  const { page, limit, skip } = parsePagination(req.query, 8, 50)

  const filter = { user: req.user._id }
  if (status && ['confirmed', 'cancelled'].includes(status)) {
    filter.status = status
  }

  const [bookings, total] = await Promise.all([
    Booking.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Booking.countDocuments(filter),
  ])

  res.json({
    success: true,
    bookings,
    pagination: buildPaginationMeta(page, limit, total),
  })
})

export const getBookingById = asyncHandler(async (req, res) => {
  const { bookingId } = req.params
  const booking = await Booking.findOne({ bookingId }).populate('user', 'name email phone').lean()

  if (!booking) {
    throw new ApiError(404, 'Booking not found.')
  }

  const isOwner = String(booking.user?._id || booking.user) === String(req.user._id)
  if (!isOwner && req.user.role !== 'admin') {
    throw new ApiError(403, 'You are not authorized to view this booking.')
  }

  res.json({ success: true, booking })
})

export const cancelBooking = asyncHandler(async (req, res) => {
  const { bookingId } = req.params

  const existing = await Booking.findOne({ bookingId })
  if (!existing) {
    throw new ApiError(404, 'Booking not found.')
  }

  const isOwner = String(existing.user) === String(req.user._id)
  if (!isOwner && req.user.role !== 'admin') {
    throw new ApiError(403, 'You are not authorized to cancel this booking.')
  }

  if (existing.status === 'cancelled') {
    throw new ApiError(400, 'This booking has already been cancelled.')
  }

  if (existing.travelDate < todayUTCISO()) {
    throw new ApiError(400, 'Past journeys cannot be cancelled.')
  }

  const updated = await Booking.findOneAndUpdate(
    { _id: existing._id, status: 'confirmed' },
    { status: 'cancelled', cancelledAt: new Date() },
    { new: true },
  )

  if (!updated) {
    throw new ApiError(409, 'Booking status changed concurrently. Please refresh.')
  }

  // Release locked seats atomically
  await SeatReservation.deleteMany({ booking: existing._id })

  res.json({
    success: true,
    message: 'Booking cancelled and seats released.',
    booking: updated,
  })
})

export const verifyTicket = asyncHandler(async (req, res) => {
  const { qrToken, bookingId } = req.body

  if (qrToken) {
    const check = validateQrTokenPayload(qrToken)
    if (!check.ok) {
      return res.json({
        success: true,
        valid: false,
        reason: check.reason,
        booking: null,
      })
    }

    const booking = await Booking.findOne({ bookingId: check.parsed.bookingId }).lean()
    if (!booking) {
      return res.json({
        success: true,
        valid: false,
        reason: 'No matching booking record exists in MongoDB Atlas.',
        booking: null,
      })
    }

    if (booking.status !== 'confirmed') {
      return res.json({
        success: true,
        valid: false,
        reason: `Ticket is marked as ${booking.status.toUpperCase()} and is not valid for boarding.`,
        booking,
      })
    }

    if (booking.qrSignature !== check.parsed.signature) {
      return res.json({
        success: true,
        valid: false,
        reason: 'QR signature does not match stored booking signature.',
        booking: null,
      })
    }

    return res.json({
      success: true,
      valid: true,
      reason: 'Cryptographic HMAC-SHA256 signature and active database booking verified.',
      booking,
    })
  }

  if (bookingId) {
    const booking = await Booking.findOne({ bookingId: bookingId.trim() }).lean()
    if (!booking) {
      return res.json({
        success: true,
        valid: false,
        reason: 'Booking ID not found in database.',
        booking: null,
      })
    }

    const signatureOk = verifyQrSignature({
      bookingId: booking.bookingId,
      busId: String(booking.bus),
      travelDate: booking.travelDate,
      seats: booking.seats,
      signature: booking.qrSignature,
    })

    if (!signatureOk) {
      return res.json({
        success: true,
        valid: false,
        reason: 'Stored booking integrity signature failed verification.',
        booking,
      })
    }

    if (booking.status !== 'confirmed') {
      return res.json({
        success: true,
        valid: false,
        reason: `Booking exists but status is ${booking.status.toUpperCase()}.`,
        booking,
      })
    }

    return res.json({
      success: true,
      valid: true,
      reason: 'Booking reference verified in MongoDB Atlas.',
      booking,
    })
  }

  throw new ApiError(400, 'Provide either qrToken or bookingId to verify.')
})

