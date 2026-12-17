import { Disc } from 'lucide-react'
import { generateSeatRows } from '../utils/formatters'

export default function SeatMap({
  totalSeats = 40,
  bookedSeats = [],
  selectedSeats = [],
  onToggleSeat,
}) {
  const rows = generateSeatRows(totalSeats)
  const bookedSet = new Set(bookedSeats)
  const selectedSet = new Set(selectedSeats)

  const renderSeat = (seatId) => {
    const isBooked = bookedSet.has(seatId)
    const isSelected = selectedSet.has(seatId)

    let seatClass =
      'border-[#D6CBB8] bg-white text-[#1C1917] hover:border-[#EA580C] hover:bg-[#FFF7ED] cursor-pointer'
    if (isBooked) {
      seatClass = 'border-stone-200 bg-stone-200 text-stone-400 cursor-not-allowed'
    } else if (isSelected) {
      seatClass =
        'border-[#EA580C] bg-[#EA580C] text-white shadow-md shadow-[#EA580C]/25 scale-[1.03] cursor-pointer'
    }

    return (
      <button
        key={seatId}
        type="button"
        disabled={isBooked}
        onClick={() => !isBooked && onToggleSeat(seatId)}
        aria-label={`Seat ${seatId} ${isBooked ? 'booked' : isSelected ? 'selected' : 'available'}`}
        className={`flex h-11 w-12 items-center justify-center rounded-xl border-2 text-xs font-bold transition-all ${seatClass}`}
      >
        {seatId}
      </button>
    )
  }

  return (
    <div className="rounded-3xl border border-[#E7DECE] bg-white p-5 sm:p-6 shadow-sm">
      {/* Legend */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-[#F3EAD8] pb-4">
        <h3 className="text-base font-bold text-[#1C1917]">Interactive Coach Seat Map</h3>
        <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-[#57534E]">
          <span className="flex items-center gap-1.5">
            <span className="h-4 w-4 rounded border-2 border-[#D6CBB8] bg-white" />
            Available
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-4 w-4 rounded border-2 border-[#EA580C] bg-[#EA580C]" />
            Selected
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-4 w-4 rounded border-2 border-stone-200 bg-stone-200" />
            Booked
          </span>
        </div>
      </div>

      {/* Coach Cabin */}
      <div className="mx-auto max-w-sm rounded-3xl border-2 border-[#E7DECE] bg-[#FBF7F0] p-5">
        <div className="mb-5 flex items-center justify-between border-b border-dashed border-[#D6CBB8] pb-3">
          <span className="text-[11px] font-bold uppercase tracking-widest text-[#78716C]">
            Front Door
          </span>
          <div className="flex items-center gap-1.5 rounded-full bg-[#1C1917] px-3 py-1 text-[11px] font-bold text-[#F97316]">
            <Disc className="h-3.5 w-3.5" />
            Driver
          </div>
        </div>

        <div className="space-y-2.5">
          {rows.map((row) => (
            <div key={row.rowNumber} className="flex items-center justify-between gap-3">
              <div className="flex gap-2">{row.left.map(renderSeat)}</div>
              <span className="w-6 text-center text-[10px] font-bold text-[#A8A29E]">
                {row.rowNumber}
              </span>
              <div className="flex gap-2">{row.right.map(renderSeat)}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
