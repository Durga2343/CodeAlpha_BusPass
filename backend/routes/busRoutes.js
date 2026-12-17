import { Router } from 'express'
import { z } from 'zod'
import {
  createBus,
  createRoute,
  deleteBus,
  deleteRoute,
  getBusDetails,
  getRoutes,
  searchBuses,
  updateBus,
} from '../controllers/busController.js'
import { protect, requireAdmin } from '../middleware/auth.js'
import { validateBody } from '../middleware/validate.js'

const router = Router()

const busTypes = ['Volvo AC Sleeper', 'Volvo AC Seater', 'AC Sleeper', 'AC Seater', 'Non-AC Seater']

const busSchema = z.object({
  busNumber: z.string().trim().min(2, 'Bus number is required.').max(24),
  operator: z.string().trim().min(2, 'Operator name is required.').max(80),
  source: z.string().trim().min(2, 'Source city is required.').max(60),
  destination: z.string().trim().min(2, 'Destination city is required.').max(60),
  departureTime: z.string().trim().min(3, 'Departure time is required.').max(15),
  arrivalTime: z.string().trim().min(3, 'Arrival time is required.').max(15),
  duration: z.string().trim().min(2, 'Duration is required.').max(24),
  busType: z.enum(busTypes),
  price: z.coerce.number().min(50, 'Ticket price must be at least 50.'),
  totalSeats: z.coerce.number().int().min(16).max(60).default(40),
  amenities: z.array(z.string().trim()).optional().default([]),
  rating: z.coerce.number().min(1).max(5).optional().default(4.5),
})

const routeSchema = z.object({
  from: z.string().trim().min(2, 'Origin city is required.'),
  to: z.string().trim().min(2, 'Destination city is required.'),
  duration: z.string().trim().min(2, 'Duration is required.'),
  priceFrom: z.coerce.number().min(50, 'Starting price must be at least 50.'),
})

router.get('/', searchBuses)
router.get('/routes', getRoutes)
router.post('/routes', protect, requireAdmin, validateBody(routeSchema), createRoute)
router.delete('/routes/:id', protect, requireAdmin, deleteRoute)

router.get('/:id', getBusDetails)
router.post('/', protect, requireAdmin, validateBody(busSchema), createBus)
router.put('/:id', protect, requireAdmin, validateBody(busSchema.partial()), updateBus)
router.delete('/:id', protect, requireAdmin, deleteBus)

export default router

