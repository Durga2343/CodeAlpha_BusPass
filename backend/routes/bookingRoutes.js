import { Router } from 'express'
import { z } from 'zod'
import {
  cancelBooking,
  createBooking,
  getBookingById,
  getMyBookings,
  verifyTicket,
} from '../controllers/bookingController.js'
import { protect } from '../middleware/auth.js'
import { validateBody } from '../middleware/validate.js'

const router = Router()

const createBookingSchema = z.object({
  busId: z.string().trim().min(1, 'busId is required.'),
  travelDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'travelDate must be YYYY-MM-DD.'),
  seats: z.array(z.string().trim().min(2).max(4)).min(1, 'Select at least 1 seat.').max(6),
  passengers: z
    .array(
      z.object({
        seatNumber: z.string().trim().min(2).max(4),
        name: z.string().trim().min(2, 'Passenger name must be at least 2 characters.').max(80),
        age: z.coerce.number().int().min(1).max(110),
        gender: z.enum(['Male', 'Female', 'Other']).default('Male'),
      }),
    )
    .optional()
    .default([]),
})

const verifySchema = z
  .object({
    qrToken: z.union([z.string(), z.record(z.any())]).optional(),
    bookingId: z.string().trim().optional(),
  })
  .refine((data) => Boolean(data.qrToken || data.bookingId), {
    message: 'Provide either qrToken or bookingId.',
  })

router.post('/verify', validateBody(verifySchema), verifyTicket)

router.use(protect)
router.post('/', validateBody(createBookingSchema), createBooking)
router.get('/my', getMyBookings)
router.get('/:bookingId', getBookingById)
router.patch('/:bookingId/cancel', cancelBooking)

export default router

