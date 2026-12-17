import { useState } from 'react'
import { CheckCircle2, QrCode, SearchCheck, ShieldAlert } from 'lucide-react'
import { bookingService } from '../services/bookingService'
import { formatDate, formatINR } from '../utils/formatters'

export default function VerifyTicket() {
  const [qrInput, setQrInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')

  const handleVerify = async (e) => {
    e.preventDefault()
    const raw = qrInput.trim()
    if (!raw) {
      setError('Paste a QR token payload or enter a Booking Reference ID.')
      return
    }
    setLoading(true)
    setError('')
    setResult(null)
    try {
      const payload = raw.startsWith('{') ? { qrToken: raw } : { bookingId: raw }
      const data = await bookingService.verifyTicket(payload)
      setResult(data)
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to verify ticket.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8 animate-fade-up">
      <div className="rounded-3xl border border-[#E7DECE] bg-white p-6 sm:p-8 shadow-sm">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#EA580C]">
          <QrCode className="h-4 w-4" />
          Cryptographic Pass Inspector
        </div>
        <h1 className="mt-2 font-display text-3xl font-bold text-[#1C1917]">
          Verify Bus Pass or Ticket
        </h1>
        <p className="mt-2 text-sm text-[#57534E]">
          Paste the QR token copied from a digital pass (for full HMAC-SHA256 signature verification)
          or check a Booking Reference ID against MongoDB Atlas.
        </p>

        <form onSubmit={handleVerify} className="mt-6 space-y-4">
          <textarea
            rows={3}
            value={qrInput}
            onChange={(e) => setQrInput(e.target.value)}
            placeholder='Paste QR JSON token or Booking ID (e.g. CBP-20261202-XXXXXX)'
            className="w-full rounded-2xl border border-[#E7DECE] bg-[#FBF7F0] p-4 font-mono text-xs text-[#1C1917] outline-none transition focus:border-[#EA580C] focus:bg-white"
          />
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-2xl bg-[#1C1917] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#EA580C] cursor-pointer"
          >
            <SearchCheck className="h-4 w-4" />
            {loading ? 'Verifying...' : 'Verify Authenticity'}
          </button>
        </form>

        {error && (
          <div className="mt-5 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-700">
            {error}
          </div>
        )}

        {result && (
          <div
            className={`mt-6 rounded-2xl border p-5 ${
              result.valid
                ? 'border-emerald-200 bg-emerald-50/70'
                : 'border-red-200 bg-red-50/70'
            }`}
          >
            <div className="flex items-center gap-2.5">
              {result.valid ? (
                <CheckCircle2 className="h-6 w-6 text-emerald-600" />
              ) : (
                <ShieldAlert className="h-6 w-6 text-red-600" />
              )}
              <div>
                <h2 className="text-base font-extrabold text-[#1C1917]">
                  {result.valid ? 'Authentic & Active Boarding Pass' : 'Pass Verification Failed'}
                </h2>
                <p className="text-xs font-medium text-[#57534E]">{result.reason}</p>
              </div>
            </div>

            {result.booking && (
              <div className="mt-4 grid gap-3 rounded-xl bg-white p-4 text-xs sm:grid-cols-2 border border-[#E7DECE]">
                <div>
                  <span className="text-[#78716C]">Booking ID:</span>{' '}
                  <strong className="text-[#1C1917]">{result.booking.bookingId}</strong>
                </div>
                <div>
                  <span className="text-[#78716C]">Status:</span>{' '}
                  <strong className="uppercase text-[#EA580C]">{result.booking.status}</strong>
                </div>
                <div>
                  <span className="text-[#78716C]">Route:</span>{' '}
                  <strong className="text-[#1C1917]">
                    {result.booking.busSnapshot?.source} → {result.booking.busSnapshot?.destination}
                  </strong>
                </div>
                <div>
                  <span className="text-[#78716C]">Travel Date:</span>{' '}
                  <strong className="text-[#1C1917]">
                    {formatDate(result.booking.travelDate)}
                  </strong>
                </div>
                <div>
                  <span className="text-[#78716C]">Seats:</span>{' '}
                  <strong className="text-[#1C1917]">
                    {(result.booking.seats || []).join(', ')}
                  </strong>
                </div>
                <div>
                  <span className="text-[#78716C]">Verified Fare:</span>{' '}
                  <strong className="text-[#1C1917]">
                    {formatINR(result.booking.totalAmount)}
                  </strong>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

