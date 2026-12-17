import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import {
  Bus,
  LogOut,
  Menu,
  QrCode,
  ShieldCheck,
  Ticket,
  User,
  X,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth()
  const [mobileOpen, setMobileOpen] = useState(false)
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    setMobileOpen(false)
    navigate('/')
  }

  const navLinkClass = ({ isActive }) =>
    `inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-medium transition-colors ${
      isActive
        ? 'bg-[#EA580C] text-white shadow-sm'
        : 'text-[#292524] hover:bg-[#F3EAD8] hover:text-[#1C1917]'
    }`

  return (
    <header className="sticky top-0 z-40 border-b border-[#E7DECE] bg-[#FBF7F0]/90 backdrop-blur-md no-print">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1C1917] text-[#F97316] shadow-sm transition-transform group-hover:scale-105">
            <Bus className="h-5 w-5" />
          </div>
          <div>
            <span className="font-display text-xl font-bold tracking-tight text-[#1C1917]">
              CloudBus
            </span>
            <span className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-[#EA580C]">
              Cloud Pass &amp; Ticketing
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1.5 md:flex">
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>
          <NavLink to="/buses" className={navLinkClass}>
            Find Buses
          </NavLink>
          <NavLink to="/verify" className={navLinkClass}>
            <QrCode className="h-4 w-4" />
            Verify Ticket
          </NavLink>

          {isAuthenticated && !isAdmin && (
            <NavLink to="/dashboard" className={navLinkClass}>
              <Ticket className="h-4 w-4" />
              My Bookings
            </NavLink>
          )}

          {isAdmin && (
            <NavLink to="/admin" className={navLinkClass}>
              <ShieldCheck className="h-4 w-4" />
              Admin Console
            </NavLink>
          )}
        </nav>

        {/* Desktop Auth Actions */}
        <div className="hidden items-center gap-3 md:flex">
          {isAuthenticated ? (
            <>
              <div className="flex items-center gap-2 rounded-full border border-[#E7DECE] bg-white px-3.5 py-1.5 text-sm">
                <User className="h-4 w-4 text-[#EA580C]" />
                <span className="font-semibold text-[#1C1917]">{user?.name}</span>
                {isAdmin && (
                  <span className="rounded-full bg-[#1C1917] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#F97316]">
                    Admin
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#D6CBB8] bg-white px-4 py-2 text-sm font-semibold text-[#1C1917] transition hover:border-[#1C1917] hover:bg-[#1C1917] hover:text-white cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-full px-4 py-2 text-sm font-semibold text-[#1C1917] transition hover:bg-[#F3EAD8]"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="rounded-full bg-[#1C1917] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#EA580C]"
              >
                Get Started
              </Link>
            </>
          )}
        </div>

        {/* Mobile Toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#E7DECE] bg-white text-[#1C1917] md:hidden"
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#E7DECE] bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-2">
            <NavLink to="/" end onClick={() => setMobileOpen(false)} className={navLinkClass}>
              Home
            </NavLink>
            <NavLink to="/buses" onClick={() => setMobileOpen(false)} className={navLinkClass}>
              Find Buses
            </NavLink>
            <NavLink to="/verify" onClick={() => setMobileOpen(false)} className={navLinkClass}>
              <QrCode className="h-4 w-4" />
              Verify Ticket
            </NavLink>
            {isAuthenticated && !isAdmin && (
              <NavLink to="/dashboard" onClick={() => setMobileOpen(false)} className={navLinkClass}>
                <Ticket className="h-4 w-4" />
                My Bookings
              </NavLink>
            )}
            {isAdmin && (
              <NavLink to="/admin" onClick={() => setMobileOpen(false)} className={navLinkClass}>
                <ShieldCheck className="h-4 w-4" />
                Admin Console
              </NavLink>
            )}
            <div className="mt-3 border-t border-[#F3EAD8] pt-3">
              {isAuthenticated ? (
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-[#1C1917]">{user?.name}</span>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#1C1917] px-4 py-2 text-xs font-semibold text-white"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Logout
                  </button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="flex-1 rounded-full border border-[#D6CBB8] py-2 text-center text-sm font-semibold text-[#1C1917]"
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileOpen(false)}
                    className="flex-1 rounded-full bg-[#EA580C] py-2 text-center text-sm font-semibold text-white"
                  >
                    Register
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
