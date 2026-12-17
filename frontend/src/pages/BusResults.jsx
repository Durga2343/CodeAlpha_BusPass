import { useCallback, useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Bus, Filter, SlidersHorizontal } from 'lucide-react'
import BusCard from '../components/BusCard'
import Pagination from '../components/Pagination'
import SearchForm from '../components/SearchForm'
import { busService } from '../services/busService'
import { BUS_TYPES, formatDate, todayISO } from '../utils/formatters'

export default function BusResults() {
  const [searchParams, setSearchParams] = useSearchParams()

  const source = searchParams.get('source') || ''
  const destination = searchParams.get('destination') || ''
  const date = searchParams.get('date') || todayISO()

  const [busType, setBusType] = useState('')
  const [sortBy, setSortBy] = useState('departure')
  const [page, setPage] = useState(1)

  const [buses, setBuses] = useState([])
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadBuses = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const data = await busService.searchBuses({
        source: source || undefined,
        destination: destination || undefined,
        date,
        busType: busType || undefined,
        sort: sortBy,
        page,
        limit: 8,
      })
      setBuses(data.buses || [])
      setPagination(data.pagination || { page: 1, totalPages: 1, total: 0 })
    } catch (err) {
      setError(err?.response?.data?.message || 'Could not load bus schedules.')
    } finally {
      setLoading(false)
    }
  }, [source, destination, date, busType, sortBy, page])

  useEffect(() => {
    loadBuses()
  }, [loadBuses])

  const handleNewSearch = (criteria) => {
    setPage(1)
    setSearchParams({
      source: criteria.source,
      destination: criteria.destination,
      date: criteria.date,
    })
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 animate-fade-up">
      <SearchForm
        compact
        initialValues={{ source, destination, date }}
        onSearch={handleNewSearch}
      />

      {/* Results Header & Filters */}
      <div className="mt-8 flex flex-col justify-between gap-4 rounded-3xl border border-[#E7DECE] bg-white p-5 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#1C1917]">
            {source && destination ? `${source} → ${destination}` : 'All Available Schedules'}
          </h1>
          <p className="mt-0.5 text-xs font-semibold text-[#57534E]">
            {formatDate(date)} · {pagination.total || buses.length} coach(es) found
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 rounded-2xl border border-[#E7DECE] bg-[#FBF7F0] px-3 py-2">
            <Filter className="h-3.5 w-3.5 text-[#EA580C]" />
            <select
              value={busType}
              onChange={(e) => {
                setBusType(e.target.value)
                setPage(1)
              }}
              className="bg-transparent text-xs font-bold text-[#1C1917] outline-none"
            >
              <option value="">All Coach Types</option>
              {BUS_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2 rounded-2xl border border-[#E7DECE] bg-[#FBF7F0] px-3 py-2">
            <SlidersHorizontal className="h-3.5 w-3.5 text-[#EA580C]" />
            <select
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value)
                setPage(1)
              }}
              className="bg-transparent text-xs font-bold text-[#1C1917] outline-none"
            >
              <option value="departure">Earliest Departure</option>
              <option value="price_asc">Lowest Price</option>
              <option value="price_desc">Highest Price</option>
              <option value="rating">Top Rated</option>
            </select>
          </div>
        </div>
      </div>

      {/* Results List */}
      <div className="mt-6 space-y-4">
        {loading ? (
          Array.from({ length: 3 }).map((_, idx) => (
            <div
              key={idx}
              className="h-36 animate-pulse rounded-3xl border border-[#E7DECE] bg-white/70"
            />
          ))
        ) : error ? (
          <div className="rounded-3xl border border-red-200 bg-red-50 p-6 text-center text-sm font-semibold text-red-700">
            {error}
          </div>
        ) : buses.length === 0 ? (
          <div className="rounded-3xl border border-[#E7DECE] bg-white p-12 text-center">
            <Bus className="mx-auto h-10 w-10 text-[#EA580C]" />
            <h2 className="mt-3 font-display text-xl font-bold text-[#1C1917]">
              No coaches matched this route
            </h2>
            <p className="mt-1 text-sm text-[#57534E]">
              Try clearing the coach filter or searching Hyderabad → Bengaluru, Mumbai → Pune, or
              Delhi → Jaipur.
            </p>
          </div>
        ) : (
          buses.map((bus) => <BusCard key={bus._id} bus={bus} travelDate={date} />)
        )}
      </div>

      <Pagination
        page={pagination.page}
        totalPages={pagination.totalPages}
        onPageChange={(nextPage) => setPage(nextPage)}
      />
    </div>
  )
}
