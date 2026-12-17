import { Booking } from '../models/Booking.js'
import { Bus } from '../models/Bus.js'
import { SeatReservation } from '../models/SeatReservation.js'
import { User } from '../models/User.js'
import { ApiError } from '../utils/ApiError.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { buildPaginationMeta, parsePagination } from '../utils/pagination.js'

export const getAdminStats = asyncHandler(async (_req, res) => {
  const [
    totalBookings,
    confirmedBookings,
    cancelledBookings,
    totalBuses,
    totalUsers,
    revenueAgg,
    recentBookings,
  ] = await Promise.all([
    Booking.countDocuments(),
    Booking.countDocuments({ status: 'confirmed' }),
    Booking.countDocuments({ status: 'cancelled' }),
    Bus.countDocuments({ isActive: true }),
    User.countDocuments(),
    Booking.aggregate([
      { $match: { status: 'confirmed' } },
      { $group: { _id: null, totalRevenue: { $sum: '$totalAmount' } } },
    ]),
    Booking.find().sort({ createdAt: -1 }).limit(8).lean(),
  ])

  const totalRevenue = revenueAgg[0]?.totalRevenue || 0
  const cancellationRate =
    totalBookings > 0 ? Math.round((cancelledBookings / totalBookings) * 100) : 0

  res.json({
    success: true,
    totalRevenue,
    totalBookings,
    confirmedBookings,
    cancelledBookings,
    cancellationRate,
    totalBuses,
    totalUsers,
    recentBookings,
  })
})

export const getAllBookings = asyncHandler(async (req, res) => {
  const { status } = req.query
  const { page, limit, skip } = parsePagination(req.query, 10, 50)

  const filter = {}
  if (status && ['confirmed', 'cancelled'].includes(status)) {
    filter.status = status
  }

  const [bookings, total] = await Promise.all([
    Booking.find(filter)
      .populate('user', 'name email phone')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Booking.countDocuments(filter),
  ])

  res.json({
    success: true,
    bookings,
    pagination: buildPaginationMeta(page, limit, total),
  })
})

export const getAllUsers = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query, 10, 50)

  const [users, total] = await Promise.all([
    User.find().sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    User.countDocuments(),
  ])

  res.json({
    success: true,
    users: users.map(({ passwordHash: _omit, ...safe }) => safe),
    pagination: buildPaginationMeta(page, limit, total),
  })
})

export const getAvailabilityMonitor = asyncHandler(async (req, res) => {
  const date = req.query.date || new Date().toISOString().slice(0, 10)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw new ApiError(400, 'Date must be in YYYY-MM-DD format.')
  }

  const [buses, counts] = await Promise.all([
    Bus.find({ isActive: true }).sort({ busNumber: 1 }).lean(),
    SeatReservation.aggregate([
      { $match: { travelDate: date } },
      { $group: { _id: '$bus', bookedCount: { $sum: 1 } } },
    ]),
  ])

  const countMap = new Map(counts.map((c) => [String(c._id), c.bookedCount]))

  const summary = buses.map((bus) => {
    const bookedCount = countMap.get(String(bus._id)) || 0
    return {
      _id: bus._id,
      busNumber: bus.busNumber,
      operator: bus.operator,
      source: bus.source,
      destination: bus.destination,
      departureTime: bus.departureTime,
      totalSeats: bus.totalSeats,
      bookedCount,
      availableSeats: Math.max(0, bus.totalSeats - bookedCount),
    }
  })

  res.json({
    success: true,
    date,
    buses: summary,
  })
})

