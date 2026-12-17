import mongoose from 'mongoose'
import { Bus } from '../models/Bus.js'
import { Route } from '../models/Route.js'
import { SeatReservation } from '../models/SeatReservation.js'
import { ApiError } from '../utils/ApiError.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { buildPaginationMeta, parsePagination } from '../utils/pagination.js'

function escapeRegex(str) {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

export const searchBuses = asyncHandler(async (req, res) => {
  const { source, destination, date, busType, sort } = req.query
  const { page, limit, skip } = parsePagination(req.query, 10, 50)

  const filter = { isActive: true }
  if (source) {
    filter.source = { $regex: new RegExp(`^${escapeRegex(source.trim())}`, 'i') }
  }
  if (destination) {
    filter.destination = { $regex: new RegExp(`^${escapeRegex(destination.trim())}`, 'i') }
  }
  if (busType) {
    filter.busType = busType
  }

  let sortStage = { departureTime: 1 }
  if (sort === 'price_asc') sortStage = { price: 1 }
  else if (sort === 'price_desc') sortStage = { price: -1 }
  else if (sort === 'rating') sortStage = { rating: -1 }

  const [buses, total] = await Promise.all([
    Bus.find(filter).sort(sortStage).skip(skip).limit(limit).lean(),
    Bus.countDocuments(filter),
  ])

  let bookedMap = new Map()
  if (date && /^\d{4}-\d{2}-\d{2}$/.test(date) && buses.length > 0) {
    const busIds = buses.map((b) => b._id)
    const counts = await SeatReservation.aggregate([
      { $match: { bus: { $in: busIds }, travelDate: date } },
      { $group: { _id: '$bus', bookedCount: { $sum: 1 } } },
    ])
    bookedMap = new Map(counts.map((item) => [String(item._id), item.bookedCount]))
  }

  const enriched = buses.map((bus) => {
    const bookedCount = bookedMap.get(String(bus._id)) || 0
    return {
      ...bus,
      bookedCount,
      availableSeats: Math.max(0, bus.totalSeats - bookedCount),
    }
  })

  res.json({
    success: true,
    buses: enriched,
    pagination: buildPaginationMeta(page, limit, total),
  })
})

export const getBusDetails = asyncHandler(async (req, res) => {
  const { id } = req.params
  const { date } = req.query

  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, 'Invalid bus identifier.')
  }

  const bus = await Bus.findOne({ _id: id, isActive: true }).lean()
  if (!bus) {
    throw new ApiError(404, 'Bus schedule not found.')
  }

  let bookedSeats = []
  if (date) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      throw new ApiError(400, 'Date must be in YYYY-MM-DD format.')
    }
    const reservations = await SeatReservation.find({ bus: bus._id, travelDate: date })
      .select('seatNumber -_id')
      .lean()
    bookedSeats = reservations.map((r) => r.seatNumber)
  }

  res.json({
    success: true,
    bus,
    bookedSeats,
    availableSeats: Math.max(0, bus.totalSeats - bookedSeats.length),
  })
})

export const getRoutes = asyncHandler(async (_req, res) => {
  const routes = await Route.find().sort({ createdAt: -1 }).lean()
  res.json({ success: true, routes })
})

export const createBus = asyncHandler(async (req, res) => {
  const bus = await Bus.create(req.body)
  res.status(201).json({ success: true, bus })
})

export const updateBus = asyncHandler(async (req, res) => {
  const { id } = req.params
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, 'Invalid bus identifier.')
  }

  const bus = await Bus.findByIdAndUpdate(id, req.body, {
    new: true,
    runValidators: true,
  })
  if (!bus) {
    throw new ApiError(404, 'Bus not found.')
  }
  res.json({ success: true, bus })
})

export const deleteBus = asyncHandler(async (req, res) => {
  const { id } = req.params
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, 'Invalid bus identifier.')
  }

  const bus = await Bus.findByIdAndDelete(id)
  if (!bus) {
    throw new ApiError(404, 'Bus not found.')
  }
  res.json({ success: true, message: 'Bus deleted successfully.' })
})

export const createRoute = asyncHandler(async (req, res) => {
  const route = await Route.create(req.body)
  res.status(201).json({ success: true, route })
})

export const deleteRoute = asyncHandler(async (req, res) => {
  const { id } = req.params
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, 'Invalid route identifier.')
  }
  const route = await Route.findByIdAndDelete(id)
  if (!route) {
    throw new ApiError(404, 'Route not found.')
  }
  res.json({ success: true, message: 'Route deleted successfully.' })
})

