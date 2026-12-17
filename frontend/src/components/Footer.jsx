import { Link } from 'react-router-dom'
import { Bus, Lock, QrCode, Server } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="border-t border-[#E7DECE] bg-[#1C1917] text-[#FBF7F0] no-print">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EA580C] text-white">
                <Bus className="h-5 w-5" />
              </div>
              <span className="font-display text-xl font-bold tracking-tight">CloudBus</span>
            </div>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-[#D6D3D1]">
              Cloud-Based Bus Pass and Ticket Booking System engineered for zero duplicate bookings,
              server-verified pricing, and cryptographically signed QR boarding passes.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#F97316]">Travel</h3>
            <ul className="mt-3 space-y-2 text-sm text-[#D6D3D1]">
              <li>
                <Link to="/buses" className="hover:text-white transition">
                  Search Coaches
                </Link>
              </li>
              <li>
                <Link to="/verify" className="hover:text-white transition">
                  Verify QR Pass
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="hover:text-white transition">
                  My Bookings &amp; PDFs
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#F97316]">
              Cloud Architecture
            </h3>
            <ul className="mt-3 space-y-2 text-xs text-[#A8A29E]">
              <li className="flex items-center gap-2">
                <Lock className="h-3.5 w-3.5 text-[#F97316]" />
                Atomic Seat Locking &amp; JWT Auth
              </li>
              <li className="flex items-center gap-2">
                <QrCode className="h-3.5 w-3.5 text-[#F97316]" />
                HMAC-SHA256 Verifiable QR Passes
              </li>
              <li className="flex items-center gap-2">
                <Server className="h-3.5 w-3.5 text-[#F97316]" />
                Stateless Multi-Instance Ready
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-[#292524] pt-6 text-xs text-[#A8A29E] sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} CloudBus Pass &amp; Ticketing Platform.</p>
          <p>Warm Cream · Burnt Orange · Charcoal Architecture</p>
        </div>
      </div>
    </footer>
  )
}
