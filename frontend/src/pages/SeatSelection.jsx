import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Download,
  Lock,
  ShieldCheck,
  Ticket,
  UserCheck,
} from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import SeatMap from '../components/SeatMap'
import { useAuth } from '../context/AuthContext'
import { bookingService } from '../services/bookingService'
import { busService } from '../services/busService'
import { downloadTicketPdf } from '../services/ticketPdf'
import { formatDate, formatINR, todayISO } from '../utils/formatters'

export default function SeatSelection() {
  const { busId } = useParams()
  const [searchParams] = useSearchParams()
  const travelDate = searchParams.get('date') || todayISO()
  const navigate = useNavigate()
  const { user, isAuthenticated } = useAuth()

  const [bus, setBus] = useState(null)
  const [bookedSeats, setBookedSeats] = useState([])
  const [selectedSeats, setSelectedSeats] = useState([])
  const [passengers, setPassengers] = useState({})
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [confirmedBooking, setConfirmedBooking] = useState(null)

  const loadSeatAvailability = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const data = await busService.getBusDetails(busId, travelDate)
      setBus(data.bus)
      setBookedSeats(data.bookedSeats || [])
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to load seat map for this coach.')
    } finally {
      setLoading(false)
    }
  }, [busId, travelDate])

  useEffect(() => {
    loadSeatAvailability()
  }, [loadSeatAvailability])

  const handleToggleSeat = (seatId) => {
    setError('')
    setSelectedSeats((prev) => {
      if (prev.includes(seatId)) {
        const next = prev.filter((s) => s !== seatId)
        setPassengers((pMap) => {
          const copy = { ...pMap }
          delete copy[seatId]
          return copy
        })
        return next
      }
      if (prev.length >= 6) {
        setError('You can select up to 6 seats per booking.')
        return prev
      }
      setPassengers((pMap) => ({
        ...pMap,
        [seatId]: {
          name: prev.length === 0 && user?.name ? user.name : '',
          age: 26,
          gender: 'Male',
        },
      }))
      return [...prev, seatId]
    })
  }

  const updatePassenger = (seatId, field, value) => {
    setPassengers((prev) => ({
      ...prev,
      [seatId]: {
        ...(prev[seatId] || { name: '', age: 26, gender: 'Male' }),
        [field]: value,
      },
    }))
  }

  const handleBookSeats = async (e) => {
    e.preventDefault()
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/seats/${busId}?date=${travelDate}` } })
      return
    }
    if (selectedSeats.length === 0) {
      setError('Please select at least one available seat.')
      return
    }

    const passengerList = selectedSeats.map((seatNumber) => {
      const info = passengers[seatNumber] || {}
      return {
        seatNumber,
        name: String(info.name || '').trim(),
        age: Number(info.age),
        gender: info.gender || 'Male',
      }
    })

    const missing = passengerList.find(
      (p) => p.name.length < 2 || !Number.isFinite(p.age) || p.age < 1 || p.age > 110,
    )
    if (missing) {
      setError(`Please enter a valid name and age (1-110) for seat ${missing.seatNumber}.`)
      return
    }

    setSubmitting(true)
    setError('')
    try {
      const res = await bookingService.createBooking({
        busId,
        travelDate,
        seats: selectedSeats,
        passengers: passengerList,
      })
      setConfirmedBooking(res.booking)
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        'Booking failed. One or more seats may have just been reserved.'
      setError(msg)
      // Refresh live seat map on conflict
      loadSeatAvailability()
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12">
        <div className="h-96 animate-pulse rounded-3xl border border-[#E7DECE] bg-white" />
      </div>
    )
  }

  if (!bus) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <p className="text-base font-bold text-red-700">{error || 'Coach not found.'}</p>
        <Link
          to="/buses"
          className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#1C1917] px-5 py-2.5 text-sm font-bold text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Buses
        </Link>
      </div>
    )
  }

  if (confirmedBooking) {
    const qrValue =
      confirmedBooking.qrToken ||
      JSON.stringify({
        bookingId: confirmedBooking.bookingId,
        signature: confirmedBooking.qrSignature,
      })

    return (
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 animate-fade-up">
        <div className="overflow-hidden rounded-3xl border border-[#E7DECE] bg-white shadow-xl">
          <div className="bg-[#1C1917] px-6 py-6 text-white sm:px-8">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#F97316]">
              <CheckCircle2 className="h-4 w-4" />
              Seats Atomically Locked &amp; Confirmed
            </div>
            <h1 className="mt-1.5 font-display text-3xl font-bold">
              Your CloudBus Pass is Ready
            </h1>
            <p className="mt-1 text-sm text-[#D6D3D1]">
              Booking Reference: <strong className="text-white">{confirmedBooking.bookingId}</strong>
            </p>
          </div>

          <div className="p-6 sm:p-8">
            <div className="flex flex-col items-center gap-6 rounded-2xl border border-[#E7DECE] bg-[#FBF7F0] p-6 sm:flex-row">
              <div className="rounded-2xl border-2 border-[#EA580C]/30 bg-white p-3">
                <QRCodeSVG value={qrValue} size={148} bgColor="#FFFFFF" fgColor="#1C1917" />
              </div>

              <div className="flex-1 space-y-2 text-sm">
                <p className="text-lg font-extrabold text-[#1C1917]">
                  {bus.source} → {bus.destination}
                </p>
                <p className="text-xs font-semibold text-[#57534E]">
                  {bus.operator} ({bus.busNumber}) · {bus.busType}
                </p>
                <div className="grid grid-cols-2 gap-3 pt-2 text-xs">
                  <div>
                    <span className="text-[#78716C]">Date</span>
                    <p className="font-bold text-[#1C1917]">
                      {formatDate(confirmedBooking.travelDate)}
                    </p>
                  </div>
                  <div>
                    <span className="text-[#78716C]">Departure</span>
                    <p className="font-bold text-[#1C1917]">{bus.departureTime}</p>
                  </div>
                  <div>
                    <span className="text-[#78716C]">Booked Seats</span>
                    <p className="font-bold text-[#EA580C]">
                      {(confirmedBooking.seats || []).join(', ')}
                    </p>
                  </div>
                  <div>
                    <span className="text-[#78716C]">Server-Verified Fare</span>
                    <p className="font-bold text-[#1C1917]">
                      {formatINR(confirmedBooking.totalAmount)}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => downloadTicketPdf(confirmedBooking)}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-2xl bg-[#EA580C] px-5 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-[#C2410C] cursor-pointer"
              >
                <Download className="h-4 w-4" />
                Download PDF Ticket
              </button>
              <Link
                to="/dashboard"
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-2xl bg-[#1C1917] px-5 py-3.5 text-sm font-bold text-white transition hover:bg-[#292524]"
              >
                <Ticket className="h-4 w-4" />
                View My Bookings
              </Link>
            </div>
          </div>
        </div>
      </div>
    )
  }

  const estimatedTotal = selectedSeats.length * Number(bus.price || 0)

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 animate-fade-up">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            to={`/buses?source=${encodeURIComponent(bus.source)}&destination=${encodeURIComponent(bus.destination)}&date=${encodeURIComponent(travelDate)}`}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#EA580C] hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Results
          </Link>
          <h1 className="mt-1 font-display text-3xl font-bold text-[#1C1917]">
            {bus.source} → {bus.destination}
          </h1>
          <p className="text-sm font-medium text-[#57534E]">
            {bus.operator} ({bus.busNumber}) · {bus.busType} · {formatDate(travelDate)} · Departs{' '}
            {bus.departureTime}
          </p>
        </div>

        <div className="rounded-2xl border border-[#E7DECE] bg-white px-4 py-2.5 text-right">
          <span className="block text-[10px] font-bold uppercase tracking-wider text-[#78716C]">
            Fare Per Seat
          </span>
          <span className="text-xl font-extrabold text-[#1C1917]">{formatINR(bus.price)}</span>
        </div>
      </div>

      {error && (
        <div className="mb-6 flex items-center gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {error}
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Seat Map */}
        <div className="lg:col-span-6">
          <SeatMap
            totalSeats={bus.totalSeats}
            bookedSeats={bookedSeats}
            selectedSeats={selectedSeats}
            onToggleSeat={handleToggleSeat}
          />
        </div>

        {/* Passenger Details & Summary */}
        <div className="lg:col-span-6">
          <form
            onSubmit={handleBookSeats}
            className="rounded-3xl border border-[#E7DECE] bg-white p-6 shadow-sm"
          >
            <div className="flex items-center justify-between border-b border-[#F3EAD8] pb-4">
              <div className="flex items-center gap-2">
                <UserCheck className="h-5 w-5 text-[#EA580C]" />
                <h2 className="text-lg font-bold text-[#1C1917]">Passenger Details</h2>
              </div>
              <span className="rounded-full bg-[#FBF7F0] px-3 py-1 text-xs font-bold text-[#EA580C]">
                {selectedSeats.length} Seat(s) Selected
              </span>
            </div>

            {selectedSeats.length === 0 ? (
              <div className="py-10 text-center text-sm text-[#57534E]">
                Tap any available white seat on the coach layout to begin booking.
              </div>
            ) : (
              <div className="mt-5 space-y-4">
                {selectedSeats.map((seatId) => {
                  const p = passengers[seatId] || { name: '', age: 26, gender: 'Male' }
                  return (
                    <div
                      key={seatId}
                      className="rounded-2xl border border-[#E7DECE] bg-[#FBF7F0] p-4"
                    >
                      <div className="mb-2.5 flex items-center justify-between">
                        <span className="rounded-lg bg-[#1C1917] px-2.5 py-1 text-xs font-bold text-white">
                          Seat {seatId}
                        </span>
                        <span className="text-xs font-bold text-[#EA580C]">
                          {formatINR(bus.price)}
                        </span>
                      </div>
                      <div className="grid gap-3 sm:grid-cols-4">
                        <input
                          type="text"
                          required
                          placeholder="Full Name"
                          value={p.name}
                          onChange={(e) => updatePassenger(seatId, 'name', e.target.value)}
                          className="sm:col-span-2 rounded-xl border border-[#E7DECE] bg-white px-3 py-2 text-xs font-semibold outline-none focus:border-[#EA580C]"
                        />
                        <input
                          type="number"
                          required
                          min={1}
                          max={110}
                          placeholder="Age"
                          value={p.age}
                          onChange={(e) => updatePassenger(seatId, 'age', e.target.value)}
                          className="rounded-xl border border-[#E7DECE] bg-white px-3 py-2 text-xs font-semibold outline-none focus:border-[#EA580C]"
                        />
                        <select
                          value={p.gender}
                          onChange={(e) => updatePassenger(seatId, 'gender', e.target.value)}
                          className="rounded-xl border border-[#E7DECE] bg-white px-3 py-2 text-xs font-semibold outline-none focus:border-[#EA580C]"
                        >
                          <option value="Male">Male</option>
                          <option value="Female">Female</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}

            {/* Fare Summary */}
            <div className="mt-6 rounded-2xl bg-[#1C1917] p-5 text-white">
              <div className="flex items-center justify-between text-xs text-[#D6D3D1]">
                <span>
                  Base Fare ({selectedSeats.length} × {formatINR(bus.price)})
                </span>
                <span>{formatINR(estimatedTotal)}</span>
              </div>
              <div className="mt-2 flex items-center justify-between border-t border-white/10 pt-3">
                <div>
                  <span className="text-xs font-semibold text-[#F97316]">Total Payable</span>
                  <p className="text-[10px] text-[#A8A29E]">
                    Final fare verified authoritatively on server
                  </p>
                </div>
                <span className="text-2xl font-extrabold">{formatINR(estimatedTotal)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting || selectedSeats.length === 0}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-[#EA580C] py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-[#C2410C] disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
            >
              {isAuthenticated ? (
                <>
                  <ShieldCheck className="h-4 w-4" />
                  {submitting ? 'Locking Seats & Issuing Pass...' : 'Confirm & Issue QR Ticket'}
                </>
              ) : (
                <>
                  <Lock className="h-4 w-4" />
                  Sign In to Book Selected Seats
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
