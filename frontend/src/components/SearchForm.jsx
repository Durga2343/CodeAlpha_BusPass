import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeftRight, Calendar, MapPin, Search } from 'lucide-react'
import { useBooking } from '../context/BookingContext'
import { POPULAR_CITIES, todayISO } from '../utils/formatters'

export default function SearchForm({ initialValues, compact = false, onSearch }) {
  const { searchCriteria, setSearchCriteria } = useBooking()
  const navigate = useNavigate()

  const [source, setSource] = useState(initialValues?.source ?? searchCriteria.source ?? 'Hyderabad')
  const [destination, setDestination] = useState(
    initialValues?.destination ?? searchCriteria.destination ?? 'Bengaluru',
  )
  const [date, setDate] = useState(initialValues?.date ?? searchCriteria.date ?? todayISO())
  const [error, setError] = useState('')

  const handleSwap = () => {
    setSource(destination)
    setDestination(source)
    setError('')
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const cleanSource = source.trim()
    const cleanDest = destination.trim()

    if (!cleanSource || !cleanDest) {
      setError('Please enter both origin and destination cities.')
      return
    }
    if (cleanSource.toLowerCase() === cleanDest.toLowerCase()) {
      setError('Origin and destination cities must be different.')
      return
    }
    if (!date) {
      setError('Please select a journey date.')
      return
    }

    setError('')
    const nextCriteria = { source: cleanSource, destination: cleanDest, date }
    setSearchCriteria(nextCriteria)

    if (onSearch) {
      onSearch(nextCriteria)
    } else {
      navigate(
        `/buses?source=${encodeURIComponent(cleanSource)}&destination=${encodeURIComponent(cleanDest)}&date=${encodeURIComponent(date)}`,
      )
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={`rounded-3xl border border-[#E7DECE] bg-white shadow-lg shadow-[#1C1917]/5 ${
        compact ? 'p-4 sm:p-5' : 'p-5 sm:p-7'
      }`}
    >
      <div className="grid gap-3 md:grid-cols-[1fr_auto_1fr_1fr_auto] md:items-end">
        {/* Source */}
        <div>
          <label
            htmlFor="search-source"
            className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#57534E]"
          >
            <MapPin className="h-3.5 w-3.5 text-[#EA580C]" />
            From City
          </label>
          <input
            id="search-source"
            list="cloudbus-cities"
            type="text"
            value={source}
            onChange={(e) => setSource(e.target.value)}
            placeholder="e.g. Hyderabad"
            className="w-full rounded-2xl border border-[#E7DECE] bg-[#FBF7F0] px-4 py-3 text-sm font-semibold text-[#1C1917] outline-none transition focus:border-[#EA580C] focus:bg-white focus:ring-2 focus:ring-[#EA580C]/15"
          />
        </div>

        {/* Swap Button */}
        <div className="flex justify-center md:pb-1">
          <button
            type="button"
            onClick={handleSwap}
            title="Swap cities"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#E7DECE] bg-[#FBF7F0] text-[#1C1917] transition hover:border-[#EA580C] hover:bg-[#EA580C] hover:text-white cursor-pointer"
          >
            <ArrowLeftRight className="h-4 w-4" />
          </button>
        </div>

        {/* Destination */}
        <div>
          <label
            htmlFor="search-destination"
            className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#57534E]"
          >
            <MapPin className="h-3.5 w-3.5 text-[#1C1917]" />
            To City
          </label>
          <input
            id="search-destination"
            list="cloudbus-cities"
            type="text"
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
            placeholder="e.g. Bengaluru"
            className="w-full rounded-2xl border border-[#E7DECE] bg-[#FBF7F0] px-4 py-3 text-sm font-semibold text-[#1C1917] outline-none transition focus:border-[#EA580C] focus:bg-white focus:ring-2 focus:ring-[#EA580C]/15"
          />
        </div>

        {/* Journey Date */}
        <div>
          <label
            htmlFor="search-date"
            className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#57534E]"
          >
            <Calendar className="h-3.5 w-3.5 text-[#EA580C]" />
            Journey Date
          </label>
          <input
            id="search-date"
            type="date"
            min={todayISO()}
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full rounded-2xl border border-[#E7DECE] bg-[#FBF7F0] px-4 py-3 text-sm font-semibold text-[#1C1917] outline-none transition focus:border-[#EA580C] focus:bg-white focus:ring-2 focus:ring-[#EA580C]/15"
          />
        </div>

        {/* Submit */}
        <button
          type="submit"
          className="inline-flex h-[46px] items-center justify-center gap-2 rounded-2xl bg-[#EA580C] px-6 text-sm font-bold text-white shadow-md shadow-[#EA580C]/25 transition hover:bg-[#C2410C] active:scale-[0.99] cursor-pointer"
        >
          <Search className="h-4 w-4" />
          Search Buses
        </button>
      </div>

      <datalist id="cloudbus-cities">
        {POPULAR_CITIES.map((city) => (
          <option key={city} value={city} />
        ))}
      </datalist>

      {error && (
        <p className="mt-3 rounded-xl bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-700">
          {error}
        </p>
      )}
    </form>
  )
}
