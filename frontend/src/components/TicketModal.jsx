import { useState } from 'react'
import { Check, Copy, Download, ShieldCheck, X } from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import { downloadTicketPdf } from '../services/ticketPdf'
import { formatDate, formatINR } from '../utils/formatters'

export default function TicketModal({ booking, onClose }) {
  const [copied, setCopied] = useState(false)
  const [downloading, setDownloading] = useState(false)

  if (!booking) return null

  const bus = booking.busSnapshot || booking.bus || {}
  const qrValue =
    booking.qrToken ||
    JSON.stringify({
      bookingId: booking.bookingId,
      signature: booking.qrSignature || '',
    })

  const handleCopyToken = async () => {
    try {
      await navigator.clipboard.writeText(qrValue)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // ignore clipboard restrictions
    }
  }

  const handleDownloadPdf = async () => {
    setDownloading(true)
    try {
      await downloadTicketPdf(booking)
    } finally {
      setDownloading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1917]/70 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-[#E7DECE] bg-[#FBF7F0] shadow-2xl animate-fade-up">
        {/* Header */}
        <div className="flex items-center justify-between bg-[#1C1917] px-6 py-4 text-white">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#F97316]">
              CloudBus Digital Boarding Pass
            </span>
            <h3 className="text-lg font-bold">{booking.bookingId}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full bg-white/10 p-2 text-white transition hover:bg-white/20 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6">
          <div className="rounded-2xl border border-[#E7DECE] bg-white p-5">
            <div className="flex flex-col items-center gap-5 sm:flex-row">
              <div className="flex flex-col items-center rounded-2xl border-2 border-[#EA580C]/30 bg-white p-3">
                <QRCodeSVG value={qrValue} size={140} bgColor="#FFFFFF" fgColor="#1C1917" />
                <span className="mt-2 inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#EA580C]">
                  <ShieldCheck className="h-3 w-3" />
                  Verified Pass
                </span>
              </div>

              <div className="flex-1 space-y-2 text-sm">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#78716C]">Route</p>
                  <p className="text-base font-extrabold text-[#1C1917]">
                    {bus.source} → {bus.destination}
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <p className="text-[#78716C]">Date</p>
                    <p className="font-bold text-[#1C1917]">{formatDate(booking.travelDate)}</p>
                  </div>
                  <div>
                    <p className="text-[#78716C]">Departure</p>
                    <p className="font-bold text-[#1C1917]">{bus.departureTime}</p>
                  </div>
                  <div>
                    <p className="text-[#78716C]">Seats</p>
                    <p className="font-bold text-[#EA580C]">{(booking.seats || []).join(', ')}</p>
                  </div>
                  <div>
                    <p className="text-[#78716C]">Total Paid</p>
                    <p className="font-bold text-[#1C1917]">{formatINR(booking.totalAmount)}</p>
                  </div>
                </div>
                <div>
                  <p className="text-xs text-[#78716C]">
                    Coach: <span className="font-semibold text-[#1C1917]">{bus.operator}</span> ·{' '}
                    {bus.busType}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={downloading}
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-2xl bg-[#EA580C] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#C2410C] cursor-pointer"
            >
              <Download className="h-4 w-4" />
              {downloading ? 'Generating PDF...' : 'Download PDF Ticket'}
            </button>
            <button
              type="button"
              onClick={handleCopyToken}
              className="inline-flex items-center justify-center gap-2 rounded-2xl border border-[#D6CBB8] bg-white px-4 py-3 text-sm font-semibold text-[#1C1917] transition hover:border-[#1C1917] cursor-pointer"
            >
              {copied ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
              {copied ? 'QR Token Copied' : 'Copy QR Token'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

