import { useCallback, useEffect, useState } from 'react'
import {
  Activity,
  Bus,
  Calendar,
  Edit3,
  IndianRupee,
  Map,
  Plus,
  QrCode,
  ShieldCheck,
  Ticket,
  Trash2,
  Users,
} from 'lucide-react'
import Pagination from '../components/Pagination'
import TicketModal from '../components/TicketModal'
import { bookingService } from '../services/bookingService'
import { busService } from '../services/busService'
import { BUS_TYPES, formatDate, formatDateTime, formatINR, todayISO } from '../utils/formatters'

const EMPTY_BUS = {
  busNumber: '',
  operator: '',
  source: '',
  destination: '',
  departureTime: '21:30',
  arrivalTime: '06:15',
  duration: '8h 45m',
  busType: 'Volvo AC Sleeper',
  price: 1199,
  totalSeats: 40,
  amenities: 'WiFi, USB charging, Blanket, Water',
}

const EMPTY_ROUTE = {
  from: '',
  to: '',
  duration: '5h 00m',
  priceFrom: 599,
}

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('overview')
  const [stats, setStats] = useState(null)
  const [buses, setBuses] = useState([])
  const [routes, setRoutes] = useState([])
  const [bookings, setBookings] = useState([])
  const [bookingsPage, setBookingsPage] = useState(1)
  const [bookingsPagination, setBookingsPagination] = useState({ page: 1, totalPages: 1 })
  const [users, setUsers] = useState([])
  const [usersPage, setUsersPage] = useState(1)
  const [usersPagination, setUsersPagination] = useState({ page: 1, totalPages: 1 })
  const [availabilityDate, setAvailabilityDate] = useState(todayISO())
  const [availabilityList, setAvailabilityList] = useState([])

  const [busForm, setBusForm] = useState(EMPTY_BUS)
  const [editingBusId, setEditingBusId] = useState('')
  const [routeForm, setRouteForm] = useState(EMPTY_ROUTE)
  const [activeTicket, setActiveTicket] = useState(null)

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [feedback, setFeedback] = useState({ type: '', message: '' })

  const showToast = (type, message) => {
    setFeedback({ type, message })
    setTimeout(() => setFeedback({ type: '', message: '' }), 4000)
  }

  const loadOverviewAndCatalog = useCallback(async () => {
    setLoading(true)
    try {
      const [statsRes, busesRes, routesRes] = await Promise.all([
        bookingService.getAdminStats(),
        busService.searchBuses({ page: 1, limit: 50 }),
        busService.getRoutes(),
      ])
      setStats(statsRes)
      setBuses(busesRes.buses || [])
      setRoutes(routesRes.routes || [])
    } catch (err) {
      showToast('error', err?.response?.data?.message || 'Failed to load admin overview.')
    } finally {
      setLoading(false)
    }
  }, [])

  const loadBookings = useCallback(async () => {
    try {
      const res = await bookingService.getAdminBookings({ page: bookingsPage, limit: 8 })
      setBookings(res.bookings || [])
      setBookingsPagination(res.pagination || { page: 1, totalPages: 1 })
    } catch (err) {
      showToast('error', err?.response?.data?.message || 'Failed to load bookings.')
    }
  }, [bookingsPage])

  const loadUsers = useCallback(async () => {
    try {
      const res = await bookingService.getAdminUsers({ page: usersPage, limit: 10 })
      setUsers(res.users || [])
      setUsersPagination(res.pagination || { page: 1, totalPages: 1 })
    } catch (err) {
      showToast('error', err?.response?.data?.message || 'Failed to load users.')
    }
  }, [usersPage])

  const loadAvailability = useCallback(async () => {
    try {
      const res = await bookingService.getAvailabilityMonitor(availabilityDate)
      setAvailabilityList(res.buses || [])
    } catch (err) {
      showToast('error', err?.response?.data?.message || 'Failed to load seat availability.')
    }
  }, [availabilityDate])

  useEffect(() => {
    loadOverviewAndCatalog()
  }, [loadOverviewAndCatalog])

  useEffect(() => {
    if (activeTab === 'bookings') loadBookings()
  }, [activeTab, loadBookings])

  useEffect(() => {
    if (activeTab === 'users') loadUsers()
  }, [activeTab, loadUsers])

  useEffect(() => {
    if (activeTab === 'availability') loadAvailability()
  }, [activeTab, loadAvailability])

  const handleSaveBus = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const payload = {
        ...busForm,
        price: Number(busForm.price),
        totalSeats: Number(busForm.totalSeats),
        amenities: String(busForm.amenities || '')
          .split(',')
          .map((item) => item.trim())
          .filter(Boolean),
      }
      if (editingBusId) {
        await busService.updateBus(editingBusId, payload)
        showToast('success', 'Bus schedule and fare updated.')
      } else {
        await busService.createBus(payload)
        showToast('success', 'New coach added to fleet.')
      }
      setBusForm(EMPTY_BUS)
      setEditingBusId('')
      loadOverviewAndCatalog()
    } catch (err) {
      showToast('error', err?.response?.data?.message || 'Could not save bus.')
    } finally {
      setSaving(false)
    }
  }

  const handleEditBus = (bus) => {
    setEditingBusId(bus._id)
    setBusForm({
      busNumber: bus.busNumber,
      operator: bus.operator,
      source: bus.source,
      destination: bus.destination,
      departureTime: bus.departureTime,
      arrivalTime: bus.arrivalTime,
      duration: bus.duration,
      busType: bus.busType,
      price: bus.price,
      totalSeats: bus.totalSeats,
      amenities: (bus.amenities || []).join(', '),
    })
    setActiveTab('buses')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleDeleteBus = async (id, label) => {
    if (!window.confirm(`Delete coach ${label}?`)) return
    try {
      await busService.deleteBus(id)
      showToast('success', `Coach ${label} removed.`)
      loadOverviewAndCatalog()
    } catch (err) {
      showToast('error', err?.response?.data?.message || 'Could not delete bus.')
    }
  }

  const handleAddRoute = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      await busService.createRoute({
        ...routeForm,
        priceFrom: Number(routeForm.priceFrom),
      })
      setRouteForm(EMPTY_ROUTE)
      showToast('success', 'Featured route added.')
      loadOverviewAndCatalog()
    } catch (err) {
      showToast('error', err?.response?.data?.message || 'Could not add route.')
    } finally {
      setSaving(false)
    }
  }

  const handleDeleteRoute = async (id) => {
    try {
      await busService.deleteRoute(id)
      showToast('success', 'Route removed.')
      loadOverviewAndCatalog()
    } catch (err) {
      showToast('error', err?.response?.data?.message || 'Could not delete route.')
    }
  }

  const tabs = [
    { id: 'overview', label: 'Statistics', icon: Activity },
    { id: 'buses', label: 'Buses & Schedules', icon: Bus },
    { id: 'routes', label: 'Popular Routes', icon: Map },
    { id: 'availability', label: 'Seat Availability', icon: Calendar },
    { id: 'bookings', label: 'All Bookings', icon: Ticket },
    { id: 'users', label: 'Registered Users', icon: Users },
  ]

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 animate-fade-up">
      {/* Header */}
      <div className="rounded-3xl bg-[#1C1917] p-6 text-white sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#F97316]">
              <ShieldCheck className="h-4 w-4" />
              Role-Protected Admin Operations
            </span>
            <h1 className="mt-1 font-display text-3xl font-bold">CloudBus Fleet Console</h1>
            <p className="mt-1 text-sm text-[#D6D3D1]">
              Manage coaches, routes, fares, live seat inventory, bookings, and passenger accounts.
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mt-6 flex flex-wrap gap-2">
          {tabs.map((tab) => {
            const Icon = tab.icon
            const active = activeTab === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition cursor-pointer ${
                  active
                    ? 'bg-[#EA580C] text-white'
                    : 'bg-white/10 text-[#E7DECE] hover:bg-white/20'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {tab.label}
              </button>
            )
          })}
        </div>
      </div>

      {feedback.message && (
        <div
          className={`mt-5 rounded-2xl border px-4 py-3 text-xs font-bold ${
            feedback.type === 'error'
              ? 'border-red-200 bg-red-50 text-red-700'
              : 'border-emerald-200 bg-emerald-50 text-emerald-800'
          }`}
        >
          {feedback.message}
        </div>
      )}

      {/* TAB: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="mt-6 space-y-6">
          {loading ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-28 animate-pulse rounded-3xl bg-white" />
              ))}
            </div>
          ) : (
            <>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-3xl border border-[#E7DECE] bg-white p-5">
                  <div className="flex items-center justify-between text-xs font-bold uppercase text-[#78716C]">
                    <span>Confirmed Revenue</span>
                    <IndianRupee className="h-4 w-4 text-[#EA580C]" />
                  </div>
                  <p className="mt-2 text-3xl font-extrabold text-[#1C1917]">
                    {formatINR(stats?.totalRevenue || 0)}
                  </p>
                  <p className="mt-1 text-xs text-[#57534E]">
                    {stats?.confirmedBookings || 0} confirmed ticket(s)
                  </p>
                </div>

                <div className="rounded-3xl border border-[#E7DECE] bg-white p-5">
                  <div className="flex items-center justify-between text-xs font-bold uppercase text-[#78716C]">
                    <span>Total Bookings</span>
                    <Ticket className="h-4 w-4 text-[#EA580C]" />
                  </div>
                  <p className="mt-2 text-3xl font-extrabold text-[#1C1917]">
                    {stats?.totalBookings || 0}
                  </p>
                  <p className="mt-1 text-xs text-[#57534E]">
                    {stats?.cancelledBookings || 0} cancelled ({stats?.cancellationRate || 0}%)
                  </p>
                </div>

                <div className="rounded-3xl border border-[#E7DECE] bg-white p-5">
                  <div className="flex items-center justify-between text-xs font-bold uppercase text-[#78716C]">
                    <span>Active Fleet</span>
                    <Bus className="h-4 w-4 text-[#EA580C]" />
                  </div>
                  <p className="mt-2 text-3xl font-extrabold text-[#1C1917]">
                    {stats?.totalBuses || buses.length}
                  </p>
                  <p className="mt-1 text-xs text-[#57534E]">
                    {routes.length} featured corridors
                  </p>
                </div>

                <div className="rounded-3xl border border-[#E7DECE] bg-white p-5">
                  <div className="flex items-center justify-between text-xs font-bold uppercase text-[#78716C]">
                    <span>Registered Users</span>
                    <Users className="h-4 w-4 text-[#EA580C]" />
                  </div>
                  <p className="mt-2 text-3xl font-extrabold text-[#1C1917]">
                    {stats?.totalUsers || 0}
                  </p>
                  <p className="mt-1 text-xs text-[#57534E]">Cloud-authenticated accounts</p>
                </div>
              </div>

              <div className="rounded-3xl border border-[#E7DECE] bg-white p-6">
                <h2 className="font-display text-xl font-bold text-[#1C1917]">
                  Recent Booking Activity
                </h2>
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-[#E7DECE] text-[#78716C]">
                      <tr>
                        <th className="py-2.5 pr-4">Booking ID</th>
                        <th className="py-2.5 pr-4">Route</th>
                        <th className="py-2.5 pr-4">Date</th>
                        <th className="py-2.5 pr-4">Seats</th>
                        <th className="py-2.5 pr-4">Fare</th>
                        <th className="py-2.5">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F3EAD8]">
                      {(stats?.recentBookings || []).map((bk) => (
                        <tr key={bk._id}>
                          <td className="py-3 pr-4 font-mono font-bold text-[#1C1917]">
                            {bk.bookingId}
                          </td>
                          <td className="py-3 pr-4 font-semibold">
                            {bk.busSnapshot?.source} → {bk.busSnapshot?.destination}
                          </td>
                          <td className="py-3 pr-4">{formatDate(bk.travelDate)}</td>
                          <td className="py-3 pr-4 font-bold text-[#EA580C]">
                            {(bk.seats || []).join(', ')}
                          </td>
                          <td className="py-3 pr-4 font-bold">{formatINR(bk.totalAmount)}</td>
                          <td className="py-3">
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                                bk.status === 'cancelled'
                                  ? 'bg-red-100 text-red-700'
                                  : 'bg-emerald-100 text-emerald-800'
                              }`}
                            >
                              {bk.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                      {(!stats?.recentBookings || stats.recentBookings.length === 0) && (
                        <tr>
                          <td colSpan={6} className="py-6 text-center text-[#78716C]">
                            No bookings recorded yet.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* TAB: BUSES & SCHEDULES */}
      {activeTab === 'buses' && (
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleSaveBus}
            className="lg:col-span-5 rounded-3xl border border-[#E7DECE] bg-white p-6 h-fit"
          >
            <h2 className="font-display text-xl font-bold text-[#1C1917]">
              {editingBusId ? 'Update Coach & Pricing' : 'Add New Coach Schedule'}
            </h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <input
                type="text"
                required
                placeholder="Bus No (e.g. CB-901)"
                value={busForm.busNumber}
                onChange={(e) => setBusForm({ ...busForm, busNumber: e.target.value })}
                className="rounded-xl border border-[#E7DECE] bg-[#FBF7F0] px-3 py-2.5 text-xs font-semibold outline-none focus:border-[#EA580C]"
              />
              <input
                type="text"
                required
                placeholder="Operator Name"
                value={busForm.operator}
                onChange={(e) => setBusForm({ ...busForm, operator: e.target.value })}
                className="rounded-xl border border-[#E7DECE] bg-[#FBF7F0] px-3 py-2.5 text-xs font-semibold outline-none focus:border-[#EA580C]"
              />
              <input
                type="text"
                required
                placeholder="Source City"
                value={busForm.source}
                onChange={(e) => setBusForm({ ...busForm, source: e.target.value })}
                className="rounded-xl border border-[#E7DECE] bg-[#FBF7F0] px-3 py-2.5 text-xs font-semibold outline-none focus:border-[#EA580C]"
              />
              <input
                type="text"
                required
                placeholder="Destination City"
                value={busForm.destination}
                onChange={(e) => setBusForm({ ...busForm, destination: e.target.value })}
                className="rounded-xl border border-[#E7DECE] bg-[#FBF7F0] px-3 py-2.5 text-xs font-semibold outline-none focus:border-[#EA580C]"
              />
              <input
                type="text"
                required
                placeholder="Departure (e.g. 21:30)"
                value={busForm.departureTime}
                onChange={(e) => setBusForm({ ...busForm, departureTime: e.target.value })}
                className="rounded-xl border border-[#E7DECE] bg-[#FBF7F0] px-3 py-2.5 text-xs font-semibold outline-none focus:border-[#EA580C]"
              />
              <input
                type="text"
                required
                placeholder="Arrival (e.g. 06:15)"
                value={busForm.arrivalTime}
                onChange={(e) => setBusForm({ ...busForm, arrivalTime: e.target.value })}
                className="rounded-xl border border-[#E7DECE] bg-[#FBF7F0] px-3 py-2.5 text-xs font-semibold outline-none focus:border-[#EA580C]"
              />
              <input
                type="text"
                required
                placeholder="Duration (e.g. 8h 45m)"
                value={busForm.duration}
                onChange={(e) => setBusForm({ ...busForm, duration: e.target.value })}
                className="rounded-xl border border-[#E7DECE] bg-[#FBF7F0] px-3 py-2.5 text-xs font-semibold outline-none focus:border-[#EA580C]"
              />
              <select
                value={busForm.busType}
                onChange={(e) => setBusForm({ ...busForm, busType: e.target.value })}
                className="rounded-xl border border-[#E7DECE] bg-[#FBF7F0] px-3 py-2.5 text-xs font-semibold outline-none focus:border-[#EA580C]"
              >
                {BUS_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
              <div>
                <label className="mb-1 block text-[10px] font-bold uppercase text-[#78716C]">
                  Ticket Price (INR)
                </label>
                <input
                  type="number"
                  required
                  min={50}
                  value={busForm.price}
                  onChange={(e) => setBusForm({ ...busForm, price: e.target.value })}
                  className="w-full rounded-xl border border-[#E7DECE] bg-[#FBF7F0] px-3 py-2.5 text-xs font-semibold outline-none focus:border-[#EA580C]"
                />
              </div>
              <div>
                <label className="mb-1 block text-[10px] font-bold uppercase text-[#78716C]">
                  Total Seats
                </label>
                <input
                  type="number"
                  required
                  min={16}
                  max={60}
                  value={busForm.totalSeats}
                  onChange={(e) => setBusForm({ ...busForm, totalSeats: e.target.value })}
                  className="w-full rounded-xl border border-[#E7DECE] bg-[#FBF7F0] px-3 py-2.5 text-xs font-semibold outline-none focus:border-[#EA580C]"
                />
              </div>
              <input
                type="text"
                placeholder="Amenities (comma-separated)"
                value={busForm.amenities}
                onChange={(e) => setBusForm({ ...busForm, amenities: e.target.value })}
                className="sm:col-span-2 rounded-xl border border-[#E7DECE] bg-[#FBF7F0] px-3 py-2.5 text-xs font-semibold outline-none focus:border-[#EA580C]"
              />
            </div>

            <div className="mt-4 flex gap-2">
              <button
                type="submit"
                disabled={saving}
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-2xl bg-[#EA580C] py-3 text-xs font-bold text-white hover:bg-[#C2410C] cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                {editingBusId ? 'Update Bus' : 'Add Bus'}
              </button>
              {editingBusId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingBusId('')
                    setBusForm(EMPTY_BUS)
                  }}
                  className="rounded-2xl border border-[#D6CBB8] px-4 py-3 text-xs font-bold text-[#1C1917] cursor-pointer"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {buses.map((bus) => (
              <div
                key={bus._id}
                className="flex flex-col justify-between gap-3 rounded-3xl border border-[#E7DECE] bg-white p-5 sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-lg bg-[#FBF7F0] px-2 py-0.5 text-xs font-bold text-[#EA580C]">
                      {bus.busNumber}
                    </span>
                    <span className="text-sm font-extrabold text-[#1C1917]">{bus.operator}</span>
                    <span className="text-xs text-[#78716C]">· {bus.busType}</span>
                  </div>
                  <p className="mt-1.5 text-sm font-bold text-[#1C1917]">
                    {bus.source} → {bus.destination}
                  </p>
                  <p className="text-xs text-[#57534E]">
                    {bus.departureTime} – {bus.arrivalTime} ({bus.duration}) · {bus.totalSeats}{' '}
                    seats · <strong className="text-[#EA580C]">{formatINR(bus.price)}</strong>
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleEditBus(bus)}
                    className="inline-flex items-center gap-1 rounded-xl border border-[#E7DECE] bg-[#FBF7F0] px-3 py-2 text-xs font-bold text-[#1C1917] hover:border-[#EA580C] cursor-pointer"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteBus(bus._id, bus.busNumber)}
                    className="inline-flex items-center gap-1 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-bold text-red-700 hover:bg-red-100 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB: ROUTES */}
      {activeTab === 'routes' && (
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleAddRoute}
            className="lg:col-span-4 rounded-3xl border border-[#E7DECE] bg-white p-6 h-fit space-y-3"
          >
            <h2 className="font-display text-xl font-bold text-[#1C1917]">Add Featured Route</h2>
            <input
              type="text"
              required
              placeholder="Origin City"
              value={routeForm.from}
              onChange={(e) => setRouteForm({ ...routeForm, from: e.target.value })}
              className="w-full rounded-xl border border-[#E7DECE] bg-[#FBF7F0] px-3.5 py-2.5 text-xs font-semibold outline-none focus:border-[#EA580C]"
            />
            <input
              type="text"
              required
              placeholder="Destination City"
              value={routeForm.to}
              onChange={(e) => setRouteForm({ ...routeForm, to: e.target.value })}
              className="w-full rounded-xl border border-[#E7DECE] bg-[#FBF7F0] px-3.5 py-2.5 text-xs font-semibold outline-none focus:border-[#EA580C]"
            />
            <input
              type="text"
              required
              placeholder="Avg Duration (e.g. 5h 10m)"
              value={routeForm.duration}
              onChange={(e) => setRouteForm({ ...routeForm, duration: e.target.value })}
              className="w-full rounded-xl border border-[#E7DECE] bg-[#FBF7F0] px-3.5 py-2.5 text-xs font-semibold outline-none focus:border-[#EA580C]"
            />
            <input
              type="number"
              required
              min={50}
              placeholder="Starting Fare (INR)"
              value={routeForm.priceFrom}
              onChange={(e) => setRouteForm({ ...routeForm, priceFrom: e.target.value })}
              className="w-full rounded-xl border border-[#E7DECE] bg-[#FBF7F0] px-3.5 py-2.5 text-xs font-semibold outline-none focus:border-[#EA580C]"
            />
            <button
              type="submit"
              disabled={saving}
              className="w-full rounded-2xl bg-[#EA580C] py-3 text-xs font-bold text-white hover:bg-[#C2410C] cursor-pointer"
            >
              Add Route
            </button>
          </form>

          <div className="lg:col-span-8 grid gap-3 sm:grid-cols-2 h-fit">
            {routes.map((route) => (
              <div
                key={route._id}
                className="flex items-center justify-between rounded-3xl border border-[#E7DECE] bg-white p-5"
              >
                <div>
                  <p className="font-bold text-[#1C1917]">
                    {route.from} → {route.to}
                  </p>
                  <p className="text-xs text-[#57534E]">
                    {route.duration} · From {formatINR(route.priceFrom)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteRoute(route._id)}
                  className="rounded-xl bg-red-50 p-2 text-red-700 hover:bg-red-100 cursor-pointer"
                  aria-label="Delete Route"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB: SEAT AVAILABILITY MONITOR */}
      {activeTab === 'availability' && (
        <div className="mt-6 rounded-3xl border border-[#E7DECE] bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#F3EAD8] pb-4">
            <div>
              <h2 className="font-display text-xl font-bold text-[#1C1917]">
                Live Seat Inventory Monitor
              </h2>
              <p className="text-xs text-[#57534E]">
                Real-time booked vs available seats from atomic seat reservations.
              </p>
            </div>
            <input
              type="date"
              value={availabilityDate}
              onChange={(e) => setAvailabilityDate(e.target.value)}
              className="rounded-2xl border border-[#E7DECE] bg-[#FBF7F0] px-4 py-2 text-xs font-bold outline-none focus:border-[#EA580C]"
            />
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {availabilityList.map((item) => {
              const pct = Math.round((item.bookedCount / Math.max(1, item.totalSeats)) * 100)
              return (
                <div
                  key={item._id}
                  className="rounded-2xl border border-[#E7DECE] bg-[#FBF7F0] p-4"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-bold text-[#1C1917]">
                        {item.busNumber} · {item.operator}
                      </p>
                      <p className="text-xs text-[#57534E]">
                        {item.source} → {item.destination} ({item.departureTime})
                      </p>
                    </div>
                    <span className="rounded-full bg-white px-3 py-1 text-xs font-extrabold text-[#EA580C] border border-[#E7DECE]">
                      {item.availableSeats}/{item.totalSeats} free
                    </span>
                  </div>
                  <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-[#E7DECE]">
                    <div
                      className="h-full rounded-full bg-[#EA580C] transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <p className="mt-1.5 text-[11px] font-medium text-[#78716C]">
                    {pct}% occupied ({item.bookedCount} booked)
                  </p>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* TAB: ALL BOOKINGS */}
      {activeTab === 'bookings' && (
        <div className="mt-6 rounded-3xl border border-[#E7DECE] bg-white p-6">
          <h2 className="font-display text-xl font-bold text-[#1C1917]">All Platform Bookings</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#E7DECE] text-[#78716C]">
                <tr>
                  <th className="py-2.5 pr-4">Booking ID</th>
                  <th className="py-2.5 pr-4">Passenger</th>
                  <th className="py-2.5 pr-4">Route</th>
                  <th className="py-2.5 pr-4">Date</th>
                  <th className="py-2.5 pr-4">Seats</th>
                  <th className="py-2.5 pr-4">Amount</th>
                  <th className="py-2.5 pr-4">Status</th>
                  <th className="py-2.5">Pass</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3EAD8]">
                {bookings.map((bk) => (
                  <tr key={bk._id}>
                    <td className="py-3 pr-4 font-mono font-bold text-[#1C1917]">{bk.bookingId}</td>
                    <td className="py-3 pr-4">
                      <p className="font-bold text-[#1C1917]">{bk.user?.name || 'Passenger'}</p>
                      <p className="text-[11px] text-[#78716C]">{bk.user?.email}</p>
                    </td>
                    <td className="py-3 pr-4 font-semibold">
                      {bk.busSnapshot?.source} → {bk.busSnapshot?.destination}
                    </td>
                    <td className="py-3 pr-4">{formatDate(bk.travelDate)}</td>
                    <td className="py-3 pr-4 font-bold text-[#EA580C]">
                      {(bk.seats || []).join(', ')}
                    </td>
                    <td className="py-3 pr-4 font-bold">{formatINR(bk.totalAmount)}</td>
                    <td className="py-3 pr-4">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                          bk.status === 'cancelled'
                            ? 'bg-red-100 text-red-700'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {bk.status}
                      </span>
                    </td>
                    <td className="py-3">
                      <button
                        type="button"
                        onClick={() => setActiveTicket(bk)}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#1C1917] px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-[#EA580C] cursor-pointer"
                      >
                        <QrCode className="h-3 w-3" />
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination
            page={bookingsPagination.page}
            totalPages={bookingsPagination.totalPages}
            onPageChange={(p) => setBookingsPage(p)}
          />
        </div>
      )}

      {/* TAB: USERS */}
      {activeTab === 'users' && (
        <div className="mt-6 rounded-3xl border border-[#E7DECE] bg-white p-6">
          <h2 className="font-display text-xl font-bold text-[#1C1917]">Registered Users</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#E7DECE] text-[#78716C]">
                <tr>
                  <th className="py-2.5 pr-4">Name</th>
                  <th className="py-2.5 pr-4">Email</th>
                  <th className="py-2.5 pr-4">Phone</th>
                  <th className="py-2.5 pr-4">Role</th>
                  <th className="py-2.5">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3EAD8]">
                {users.map((u) => (
                  <tr key={u._id}>
                    <td className="py-3 pr-4 font-bold text-[#1C1917]">{u.name}</td>
                    <td className="py-3 pr-4">{u.email}</td>
                    <td className="py-3 pr-4">{u.phone}</td>
                    <td className="py-3 pr-4">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                          u.role === 'admin'
                            ? 'bg-[#1C1917] text-[#F97316]'
                            : 'bg-[#FBF7F0] text-[#57534E]'
                        }`}
                      >
                        {u.role}
                      </span>
                    </td>
                    <td className="py-3 text-[#78716C]">{formatDateTime(u.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination
            page={usersPagination.page}
            totalPages={usersPagination.totalPages}
            onPageChange={(p) => setUsersPage(p)}
          />
        </div>
      )}

      {activeTicket && <TicketModal booking={activeTicket} onClose={() => setActiveTicket(null)} />}
    </div>
  )
}
