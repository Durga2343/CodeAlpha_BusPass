import QRCode from 'qrcode'
import { createQrSignature, verifyQrSignature } from '../utils/crypto.js'

export async function generateBookingQr({ bookingId, busId, travelDate, seats }) {
  const qrSignature = createQrSignature({ bookingId, busId, travelDate, seats })
  const qrToken = JSON.stringify({
    bookingId,
    busId: String(busId),
    travelDate,
    seats,
    signature: qrSignature,
  })

  const qrCodeDataUrl = await QRCode.toDataURL(qrToken, {
    width: 320,
    margin: 1,
    color: {
      dark: '#1C1917',
      light: '#FFFFFF',
    },
  })

  return { qrSignature, qrToken, qrCodeDataUrl }
}

export function validateQrTokenPayload(rawToken) {
  let parsed
  try {
    parsed = typeof rawToken === 'string' ? JSON.parse(rawToken) : rawToken
  } catch {
    return { ok: false, reason: 'Malformed QR token JSON.' }
  }

  const { bookingId, busId, travelDate, seats, signature } = parsed || {}
  if (!bookingId || !busId || !travelDate || !Array.isArray(seats) || !signature) {
    return { ok: false, reason: 'QR payload is missing required verification fields.' }
  }

  const signatureValid = verifyQrSignature({ bookingId, busId, travelDate, seats, signature })
  if (!signatureValid) {
    return { ok: false, reason: 'Cryptographic QR signature mismatch. Possible tampering.' }
  }

  return { ok: true, parsed }
}

