import { Router } from 'express'
import {
  getAdminStats,
  getAllBookings,
  getAllUsers,
  getAvailabilityMonitor,
} from '../controllers/adminController.js'
import { protect, requireAdmin } from '../middleware/auth.js'

const router = Router()

router.use(protect, requireAdmin)

router.get('/stats', getAdminStats)
router.get('/bookings', getAllBookings)
router.get('/users', getAllUsers)
router.get('/availability', getAvailabilityMonitor)

export default router

