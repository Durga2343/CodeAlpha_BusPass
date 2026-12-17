import { jsPDF } from 'jspdf'
import QRCode from 'qrcode'
import { formatDate, formatDateTime } from '../utils/formatters'

function formatCurrencyASCII(amount) {
  return `INR ${Number(amount || 0).toLocaleString('en-IN')}`
}

export async function downloadTicketPdf(booking) {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  })

  const qrContent =
    booking.qrToken ||
    JSON.stringify({
      bookingId: booking.bookingId,
      signature: booking.qrSignature || '',
    })

  const qrDataUrl =
    booking.qrCodeDataUrl ||
    (await QRCode.toDataURL(qrContent, {
      width: 320,
      margin: 1,
      color: { dark: '#1C1917', light: '#FFFFFF' },
    }))

  // Warm cream page background
  doc.setFillColor(251, 247, 240)
  doc.rect(0, 0, 210, 297, 'F')

  // Top Charcoal Header Card
  doc.setFillColor(28, 25, 23)
  doc.roundedRect(14, 14, 182, 34, 4, 4, 'F')

  doc.setTextColor(251, 247, 240)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(18)
  doc.text('CLOUDBUS', 22, 28)

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9)
  doc.setTextColor(249, 115, 22)
  doc.text('CLOUD-BASED BUS PASS & VERIFIED E-TICKET', 22, 35)

  // Status badge on top right
  const isCancelled = booking.status === 'cancelled'
  doc.setFillColor(isCancelled ? 220 : 234, isCancelled ? 38 : 88, isCancelled ? 38 : 12)
  doc.roundedRect(148, 22, 40, 10, 2, 2, 'F')
  doc.setTextColor(255, 255, 255)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(9)
  doc.text((booking.status || 'CONFIRMED').toUpperCase(), 168, 28.5, { align: 'center' })

  // Main White Ticket Card
  doc.setFillColor(255, 255, 255)
  doc.setDrawColor(231, 222, 206)
  doc.roundedRect(14, 54, 182, 164, 4, 4, 'FD')

  // Booking ID & Date Row
  doc.setTextColor(120, 113, 108)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(8.5)
  doc.text('BOOKING REFERENCE', 22, 65)
  doc.text('JOURNEY DATE', 110, 65)

  doc.setTextColor(28, 25, 23)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(13)
  doc.text(booking.bookingId || '-', 22, 72)
  doc.text(formatDate(booking.travelDate) || '-', 110, 72)

  // Divider
  doc.setDrawColor(243, 234, 216)
  doc.line(22, 78, 188, 78)

  // Route Banner
  const bus = booking.busSnapshot || booking.bus || {}
  doc.setTextColor(234, 88, 12)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(8.5)
  doc.text('ROUTE & SCHEDULE', 22, 87)

  doc.setTextColor(28, 25, 23)
  doc.setFontSize(16)
  doc.text(`${bus.source || ''}  ->  ${bus.destination || ''}`, 22, 96)

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(10)
  doc.setTextColor(87, 83, 78)
  doc.text(
    `Departure: ${bus.departureTime || '-'}   |   Arrival: ${bus.arrivalTime || '-'}   |   Duration: ${bus.duration || '-'}`,
    22,
    104,
  )
  doc.text(
    `Operator: ${bus.operator || '-'} (${bus.busNumber || '-'})   |   Coach: ${bus.busType || '-'}`,
    22,
    111,
  )

  doc.line(22, 117, 188, 117)

  // Left Details + Right QR Code
  doc.setTextColor(120, 113, 108)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(8.5)
  doc.text('PASSENGERS & SEATS', 22, 126)

  const passengers = booking.passengers || []
  let y = 133
  if (passengers.length > 0) {
    passengers.slice(0, 6).forEach((p) => {
      doc.setTextColor(28, 25, 23)
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(10)
      doc.text(`Seat ${p.seatNumber}`, 22, y)
      doc.setFont('helvetica', 'normal')
      doc.text(`${p.name} (${p.age} yrs, ${p.gender})`, 46, y)
      y += 7
    })
  } else {
    doc.setTextColor(28, 25, 23)
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(10.5)
    doc.text(`Seats: ${(booking.seats || []).join(', ')}`, 22, y)
    y += 8
  }

  // Payment Summary Box on left
  doc.setFillColor(251, 247, 240)
  doc.roundedRect(22, 178, 104, 28, 3, 3, 'F')
  doc.setTextColor(120, 113, 108)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(8)
  doc.text('TOTAL FARE PAID (BACKEND VERIFIED)', 27, 186)

  doc.setTextColor(234, 88, 12)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(15)
  doc.text(formatCurrencyASCII(booking.totalAmount), 27, 195)

  doc.setTextColor(87, 83, 78)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8)
  doc.text(`Booked on: ${formatDateTime(booking.createdAt)}`, 27, 202)

  // QR Code Box on right
  doc.setDrawColor(234, 88, 12)
  doc.roundedRect(136, 124, 52, 66, 3, 3, 'D')
  doc.addImage(qrDataUrl, 'PNG', 141, 129, 42, 42)
  doc.setTextColor(28, 25, 23)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(8)
  doc.text('SCAN TO VERIFY', 162, 178, { align: 'center' })
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(7)
  doc.setTextColor(120, 113, 108)
  doc.text('HMAC-SHA256 Signed Pass', 162, 184, { align: 'center' })

  // Footer Guidelines
  doc.setTextColor(87, 83, 78)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9)
  doc.text('Boarding Instructions:', 16, 232)
  doc.text('1. Arrive at the boarding point at least 20 minutes prior to scheduled departure.', 16, 239)
  doc.text('2. Present this PDF or the live QR pass in your CloudBus account alongside a valid photo ID.', 16, 245)
  doc.text('3. Ticket authenticity can be verified online at /verify using your Booking Reference or QR code.', 16, 251)

  doc.save(`CloudBus-Ticket-${booking.bookingId}.pdf`)
}

