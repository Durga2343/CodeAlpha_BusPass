import crypto from 'crypto'
import { env } from '../config/env.js'

export function generateBookingId(travelDate) {
  const datePart = String(travelDate || new Date().toISOString().slice(0, 10)).replace(/-/g, '')
  const randomPart = crypto.randomBytes(4).toString('hex').toUpperCase()
  return `CBP-${datePart}-${randomPart}`
}

export function createQrSignature({ bookingId, busId, travelDate, seats }) {
  const sortedSeats = [...(seats || [])].sort().join(',')
  const canonical = `${bookingId}|${busId}|${travelDate}|${sortedSeats}`
  return crypto.createHmac('sha256', env.qrSecret).update(canonical).digest('hex')
}

export function verifyQrSignature({ bookingId, busId, travelDate, seats, signature }) {
  if (!signature || !bookingId || !busId || !travelDate || !Array.isArray(seats)) {
    return false
  }
  const expected = createQrSignature({ bookingId, busId, travelDate, seats })
  const sigBuf = Buffer.from(String(signature), 'utf8')
  const expBuf = Buffer.from(expected, 'utf8')
  if (sigBuf.length !== expBuf.length) return false
  return crypto.timingSafeEqual(sigBuf, expBuf)
}

