import { ArrowRight, Clock, ShieldCheck, Sparkles, Star, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import { formatINR } from '../utils/formatters'

export default function BusCard({ bus, travelDate }) {
  const available = bus.availableSeats ?? bus.totalSeats ?? 40
  const isSoldOut = available <= 0

  return (
    <article className="group rounded-3xl border border-[#E7DECE] bg-white p-5 sm:p-6 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[#EA580C]/40 hover:shadow-lg hover:shadow-[#1C1917]/5">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        {/* Operator & Coach Info */}
        <div className="min-w-[220px]">
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-[#FBF7F0] px-2.5 py-1 text-xs font-bold text-[#EA580C] border border-[#F3EAD8]">
              {bus.busNumber}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#1C1917] px-2.5 py-1 text-xs font-semibold text-white">
              <Star className="h-3 w-3 fill-[#F97316] text-[#F97316]" />
              {Number(bus.rating || 4.5).toFixed(1)}
            </span>
          </div>
          <h3 className="mt-2.5 text-lg font-bold text-[#1C1917]">{bus.operator}</h3>
          <p className="text-sm font-medium text-[#57534E]">{bus.busType}</p>

          {bus.amenities?.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {bus.amenities.slice(0, 4).map((amenity) => (
                <span
                  key={amenity}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#FBF7F0] px-2 py-0.5 text-[11px] font-medium text-[#57534E]"
                >
                  <Sparkles className="h-2.5 w-2.5 text-[#EA580C]" />
                  {amenity}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Route & Schedule */}
        <div className="flex flex-1 items-center justify-between gap-4 rounded-2xl bg-[#FBF7F0] px-5 py-4 border border-[#F3EAD8]">
          <div>
            <p className="text-xl font-extrabold text-[#1C1917]">{bus.departureTime}</p>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#57534E]">
              {bus.source}
            </p>
          </div>

          <div className="flex flex-1 flex-col items-center px-2">
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#78716C]">
              <Clock className="h-3 w-3 text-[#EA580C]" />
              {bus.duration}
            </span>
            <div className="my-1.5 flex w-full items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-[#1C1917]" />
              <div className="h-[2px] flex-1 border-b-2 border-dashed border-[#D6CBB8]" />
              <ArrowRight className="h-3.5 w-3.5 text-[#EA580C]" />
            </div>
            <span className="text-[11px] font-medium text-[#78716C]">Direct Coach</span>
          </div>

          <div className="text-right">
            <p className="text-xl font-extrabold text-[#1C1917]">{bus.arrivalTime}</p>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#57534E]">
              {bus.destination}
            </p>
          </div>
        </div>

        {/* Price & Booking CTA */}
        <div className="flex items-center justify-between gap-4 border-t border-[#F3EAD8] pt-4 lg:min-w-[200px] lg:flex-col lg:items-end lg:border-t-0 lg:pt-0">
          <div className="lg:text-right">
            <p className="text-2xl font-extrabold text-[#1C1917]">{formatINR(bus.price)}</p>
            <p className="mt-0.5 flex items-center gap-1 text-xs font-semibold text-[#57534E] lg:justify-end">
              <Users className="h-3.5 w-3.5 text-[#EA580C]" />
              {isSoldOut ? (
                <span className="text-red-600">Sold out for this date</span>
              ) : (
                <span>
                  {available} of {bus.totalSeats} seats left
                </span>
              )}
            </p>
          </div>

          {isSoldOut ? (
            <button
              type="button"
              disabled
              className="rounded-2xl bg-stone-200 px-5 py-3 text-sm font-bold text-stone-500 cursor-not-allowed"
            >
              Sold Out
            </button>
          ) : (
            <Link
              to={`/seats/${bus._id}?date=${encodeURIComponent(travelDate)}`}
              className="inline-flex items-center gap-2 rounded-2xl bg-[#1C1917] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#EA580C] shadow-sm"
            >
              Select Seats
              <ShieldCheck className="h-4 w-4" />
            </Link>
          )}
        </div>
      </div>
    </article>
  )
}
