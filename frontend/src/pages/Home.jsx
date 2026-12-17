import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, CheckCircle2, Clock, Lock, QrCode, ShieldCheck, Sparkles } from 'lucide-react'
import heroCoachImg from '../assets/hero-coach.jpg'
import passBannerImg from '../assets/pass-banner.jpg'
import SearchForm from '../components/SearchForm'
import { useBooking } from '../context/BookingContext'
import { formatINR, todayISO } from '../utils/formatters'

const FALLBACK_ROUTES = [
  { _id: 'r1', from: 'Hyderabad', to: 'Bengaluru', duration: '8h 45m', priceFrom: 899 },
  { _id: 'r2', from: 'Mumbai', to: 'Pune', duration: '3h 20m', priceFrom: 499 },
  { _id: 'r3', from: 'Delhi', to: 'Jaipur', duration: '5h 10m', priceFrom: 799 },
  { _id: 'r4', from: 'Chennai', to: 'Bengaluru', duration: '6h 00m', priceFrom: 699 },
  { _id: 'r5', from: 'Bengaluru', to: 'Goa', duration: '10h 30m', priceFrom: 1499 },
  { _id: 'r6', from: 'Hyderabad', to: 'Chennai', duration: '11h 15m', priceFrom: 1099 },
]

const PILLARS = [
  {
    icon: Lock,
    title: 'Zero Duplicate Bookings',
    description:
      'Atomic seat-locking transactions in MongoDB Atlas ensure two travelers can never claim the same seat.',
  },
  {
    icon: ShieldCheck,
    title: 'Tamper-Proof Pricing',
    description:
      'Fares are computed strictly on our stateless backend servers — eliminating client-side price tampering.',
  },
  {
    icon: QrCode,
    title: 'Signed QR & PDF Passes',
    description:
      'Every ticket carries an HMAC-SHA256 verifiable QR pass and downloadable PDF boarding slip.',
  },
]

export default function Home() {
  const { routes, fetchRoutes } = useBooking()
  const navigate = useNavigate()

  useEffect(() => {
    fetchRoutes()
  }, [fetchRoutes])

  const displayRoutes = routes.length > 0 ? routes : FALLBACK_ROUTES

  const openRoute = (route) => {
    navigate(
      `/buses?source=${encodeURIComponent(route.from)}&destination=${encodeURIComponent(route.to)}&date=${todayISO()}`,
    )
  }

  return (
    <div className="animate-fade-up">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-[#1C1917] text-[#FBF7F0]">
        <div className="absolute inset-0 bg-gradient-to-br from-[#1C1917] via-[#292524] to-[#431407]/70" />
        <div className="relative mx-auto max-w-7xl px-4 pb-16 pt-12 sm:px-6 lg:px-8 lg:pt-16">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#F97316]/30 bg-[#EA580C]/15 px-3.5 py-1.5 text-xs font-bold uppercase tracking-widest text-[#F97316]">
                <Sparkles className="h-3.5 w-3.5" />
                Cloud-Based Bus Pass &amp; Ticketing
              </span>
              <h1 className="mt-5 font-display text-4xl font-bold leading-[1.1] tracking-tight text-white sm:text-5xl lg:text-6xl">
                Intercity Bus Travel,{' '}
                <span className="text-[#F97316]">Engineered for Trust.</span>
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#D6D3D1] sm:text-lg">
                Reserve verified sleeper and express coaches across India with real-time seat
                maps, cryptographic QR boarding passes, and instant PDF tickets backed by cloud
                infrastructure.
              </p>

              <div className="mt-7 flex flex-wrap gap-5 text-xs font-semibold text-[#E7DECE]">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-[#F97316]" />
                  Atomic Seat Locking
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-[#F97316]" />
                  Instant PDF &amp; QR Pass
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-[#F97316]" />
                  Easy Eligible Cancellation
                </span>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-[#292524] shadow-2xl">
                <img
                  src={heroCoachImg}
                  alt="CloudBus luxury sleeper coach at golden hour"
                  className="h-72 w-full object-cover sm:h-80"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1C1917] via-[#1C1917]/20 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-5">
                  <p className="text-[11px] font-bold uppercase tracking-widest text-[#F97316]">
                    Featured Evening Coach
                  </p>
                  <p className="mt-1 text-lg font-bold text-white">
                    Hyderabad → Bengaluru Volvo Sleeper
                  </p>
                  <p className="mt-0.5 text-xs text-[#D6D3D1]">
                    Departs 21:30 · Arrives 06:15 · Starting {formatINR(899)}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Search Form Floating Card */}
          <div className="mt-10">
            <SearchForm />
          </div>
        </div>
      </section>

      {/* Popular Routes */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#EA580C]">
              Popular Corridors
            </p>
            <h2 className="mt-1.5 font-display text-3xl font-bold text-[#1C1917]">
              Express routes departing daily
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('/buses')}
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#EA580C] hover:text-[#C2410C] cursor-pointer"
          >
            Browse all schedules
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {displayRoutes.map((route) => (
            <button
              key={route._id || `${route.from}-${route.to}`}
              type="button"
              onClick={() => openRoute(route)}
              className="group flex items-center justify-between rounded-3xl border border-[#E7DECE] bg-white p-5 text-left shadow-sm transition-all hover:-translate-y-0.5 hover:border-[#EA580C]/50 hover:shadow-md cursor-pointer"
            >
              <div>
                <p className="text-lg font-bold text-[#1C1917] group-hover:text-[#EA580C] transition">
                  {route.from} → {route.to}
                </p>
                <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-[#57534E]">
                  <Clock className="h-3.5 w-3.5 text-[#EA580C]" />
                  Avg. {route.duration}
                </p>
              </div>
              <div className="text-right">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-[#78716C]">
                  From
                </span>
                <span className="text-lg font-extrabold text-[#1C1917]">
                  {formatINR(route.priceFrom)}
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Architecture & Trust Pillars */}
      <section className="border-y border-[#E7DECE] bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-3xl border border-[#E7DECE] shadow-lg">
                <img
                  src={passBannerImg}
                  alt="Scenic highway sunset artwork"
                  className="h-72 w-full object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-7">
              <p className="text-xs font-bold uppercase tracking-widest text-[#EA580C]">
                Built for Reliability &amp; Scale
              </p>
              <h2 className="mt-1.5 font-display text-3xl font-bold text-[#1C1917]">
                No lost tickets. No double seats.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#57534E]">
                Every booking is stored permanently in MongoDB Atlas with unique ticket identifiers
                and cryptographic signatures, allowing conductors and passengers to validate passes
                in seconds.
              </p>

              <div className="mt-7 grid gap-4 sm:grid-cols-3">
                {PILLARS.map((pillar) => {
                  const Icon = pillar.icon
                  return (
                    <div
                      key={pillar.title}
                      className="rounded-2xl border border-[#E7DECE] bg-[#FBF7F0] p-4"
                    >
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1C1917] text-[#F97316]">
                        <Icon className="h-5 w-5" />
                      </div>
                      <h3 className="mt-3 text-sm font-bold text-[#1C1917]">{pillar.title}</h3>
                      <p className="mt-1 text-xs leading-relaxed text-[#57534E]">
                        {pillar.description}
                      </p>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
