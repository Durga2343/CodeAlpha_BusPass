import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Ban,
  Calendar,
  Download,
  QrCode,
  Search,
  Ticket,
  XCircle,
} from 'lucide-react'
import Pagination from '../components/Pagination'
import TicketModal from '../components/TicketModal'
import { useAuth } from '../context/AuthContext'
import { bookingService } from '../services/bookingService'
import { downloadTicketPdf } from '../services/ticketPdf'
import { formatDate, formatINR, todayISO } from '../utils/formatters'

export default function UserDashboard() {
  const { user } = useAuth()
  const [bookings, setBookings] = useState([])
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 })
  const [statusFilter, setStatusFilter] = useState('')
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [activeTicket, setActiveTicket] = useState(null)
  const [cancellingId, setCancellingId] = useState('')

  const fetchBookings = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const data = await bookingService.getMyBookings({
        page,
        limit: 6,
        status: statusFilter || undefined,
      })
      setBookings(data.bookings || [])
      setPagination(data.pagination || { page: 1, totalPages: 1, total: 0 })
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to load booking history.')
    } finally {
      setLoading(false)
    }
  }, [page, statusFilter])

  useEffect(() => {
    fetchBookings()
  }, [fetchBookings])

  const isCancelEligible = (booking) =>
    booking.status === 'confirmed' && String(booking.travelDate).slice(0, 10) >= todayISO()

  const handleCancel = async (bookingId) => {
    if (!window.confirm(`Cancel booking ${bookingId}? Seats will be released immediately.`)) {
      return
    }
    setCancellingId(bookingId)
    setError('')
    try {
      await bookingService.cancelBooking(bookingId)
      fetchBookings()
    } catch (err) {
      setError(err?.response?.data?.message || 'Could not cancel booking.')
    } finally {
      setCancellingId('')
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 animate-fade-up">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 rounded-3xl bg-[#1C1917] p-6 text-white sm:flex-row sm:items-center sm:p-8">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-[#F97316]">
            Passenger Pass Vault
          </span>
          <h1 className="mt-1 font-display text-3xl font-bold">Welcome, {user?.name}</h1>
          <p className="mt-1 text-sm text-[#D6D3D1]">
            Access your cloud-stored tickets, download PDF boarding passes, or cancel eligible trips.
          </p>
        </div>

        <Link
          to="/buses"
          className="inline-flex items-center gap-2 rounded-2xl bg-[#EA580C] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#C2410C]"
        >
          <Search className="h-4 w-4" />
          Book New Journey
        </Link>
      </div>

      {/* Filter Bar */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {['', 'confirmed', 'cancelled'].map((status) => (
            <button
              key={status || 'all'}
              type="button"
              onClick={() => {
                setStatusFilter(status)
                setPage(1)
              }}
              className={`rounded-full px-4 py-2 text-xs font-bold capitalize transition cursor-pointer ${
                statusFilter === status
                  ? 'bg-[#1C1917] text-white'
                  : 'border border-[#E7DECE] bg-white text-[#57534E] hover:border-[#EA580C]'
              }`}
            >
              {status || 'All Bookings'}
            </button>
          ))}
        </div>
        <span className="text-xs font-semibold text-[#57534E]">
          {pagination.total || 0} total record(s)
        </span>
      </div>

      {error && (
        <div className="mt-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">
          {error}
        </div>
      )}

      {/* Bookings List */}
      <div className="mt-5 space-y-4">
        {loading ? (
          Array.from({ length: 3 }).map((_, idx) => (
            <div
              key={idx}
              className="h-36 animate-pulse rounded-3xl border border-[#E7DECE] bg-white"
            />
          ))
        ) : bookings.length === 0 ? (
          <div className="rounded-3xl border border-[#E7DECE] bg-white p-12 text-center">
            <Ticket className="mx-auto h-10 w-10 text-[#EA580C]" />
            <h2 className="mt-3 font-display text-xl font-bold text-[#1C1917]">No bookings yet</h2>
            <p className="mt-1 text-sm text-[#57534E]">
              Search an intercity route to reserve your first verified CloudBus ticket.
            </p>
            <Link
              to="/buses"
              className="mt-5 inline-flex items-center gap-2 rounded-2xl bg-[#1C1917] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#EA580C]"
            >
              Explore Buses
            </Link>
          </div>
        ) : (
          bookings.map((booking) => {
            const bus = booking.busSnapshot || {}
            const isCancelled = booking.status === 'cancelled'
            const eligible = isCancelEligible(booking)

            return (
              <article
                key={booking._id || booking.bookingId}
                className="rounded-3xl border border-[#E7DECE] bg-white p-5 sm:p-6 shadow-sm"
              >
                <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-lg bg-[#FBF7F0] px-2.5 py-1 font-mono text-xs font-bold text-[#1C1917] border border-[#E7DECE]">
                        {booking.bookingId}
                      </span>
                      <span
                        className={`rounded-full px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider ${
                          isCancelled
                            ? 'bg-red-100 text-red-700'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {booking.status}
                      </span>
                    </div>

                    <h3 className="mt-2.5 text-lg font-extrabold text-[#1C1917]">
                      {bus.source} → {bus.destination}
                    </h3>
                    <p className="mt-0.5 text-xs font-medium text-[#57534E]">
                      {bus.operator} ({bus.busNumber}) · {bus.busType}
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-4 rounded-2xl bg-[#FBF7F0] px-4 py-3 text-xs border border-[#F3EAD8]">
                    <div>
                      <span className="flex items-center gap-1 text-[#78716C]">
                        <Calendar className="h-3 w-3 text-[#EA580C]" />
                        Date
                      </span>
                      <p className="mt-0.5 font-bold text-[#1C1917]">
                        {formatDate(booking.travelDate)}
                      </p>
                    </div>
                    <div>
                      <span className="text-[#78716C]">Seats</span>
                      <p className="mt-0.5 font-bold text-[#EA580C]">
                        {(booking.seats || []).join(', ')}
                      </p>
                    </div>
                    <div>
                      <span className="text-[#78716C]">Total Paid</span>
                      <p className="mt-0.5 font-bold text-[#1C1917]">
                        {formatINR(booking.totalAmount)}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setActiveTicket(booking)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#1C1917] px-3.5 py-2.5 text-xs font-bold text-white transition hover:bg-[#EA580C] cursor-pointer"
                    >
                      <QrCode className="h-3.5 w-3.5" />
                      QR Pass
                    </button>

                    <button
                      type="button"
                      onClick={() => downloadTicketPdf(booking)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#D6CBB8] bg-white px-3.5 py-2.5 text-xs font-bold text-[#1C1917] transition hover:border-[#EA580C] cursor-pointer"
                    >
                      <Download className="h-3.5 w-3.5" />
                      PDF
                    </button>

                    {eligible ? (
                      <button
                        type="button"
                        disabled={cancellingId === booking.bookingId}
                        onClick={() => handleCancel(booking.bookingId)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-bold text-red-700 transition hover:bg-red-100 cursor-pointer disabled:opacity-50"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        {cancellingId === booking.bookingId ? 'Cancelling...' : 'Cancel'}
                      </button>
                    ) : (
                      isCancelled && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#78716C]">
                          <Ban className="h-3.5 w-3.5" />
                          Seats Released
                        </span>
                      )
                    )}
                  </div>
                </div>
              </article>
            )
          })
        )}
      </div>

      <Pagination
        page={pagination.page}
        totalPages={pagination.totalPages}
        onPageChange={(nextPage) => setPage(nextPage)}
      />

      {activeTicket && <TicketModal booking={activeTicket} onClose={() => setActiveTicket(null)} />}
    </div>
  )
}
