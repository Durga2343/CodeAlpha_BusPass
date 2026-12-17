import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Lock, Mail, ShieldCheck } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const redirectTo = location.state?.from || null

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!email.trim() || !password) {
      setError('Please enter both your email and password.')
      return
    }
    setLoading(true)
    setError('')
    try {
      const user = await login({ email: email.trim(), password })
      if (redirectTo) {
        navigate(redirectTo, { replace: true })
      } else if (user.role === 'admin') {
        navigate('/admin', { replace: true })
      } else {
        navigate('/dashboard', { replace: true })
      }
    } catch (err) {
      setError(err?.response?.data?.message || 'Invalid credentials. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto flex min-h-[75vh] max-w-md items-center px-4 py-12 animate-fade-up">
      <div className="w-full rounded-3xl border border-[#E7DECE] bg-white p-7 sm:p-8 shadow-lg shadow-[#1C1917]/5">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#EA580C]">
          <ShieldCheck className="h-4 w-4" />
          Secure JWT Sign In
        </div>
        <h1 className="mt-2 font-display text-3xl font-bold text-[#1C1917]">Welcome back</h1>
        <p className="mt-1 text-sm text-[#57534E]">
          Sign in to manage bookings, download PDF passes, or access the admin console.
        </p>

        {error && (
          <div className="mt-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="login-email" className="mb-1.5 block text-xs font-bold text-[#292524]">
              Email Address
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-[#78716C]" />
              <input
                id="login-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-2xl border border-[#E7DECE] bg-[#FBF7F0] py-3 pl-10 pr-4 text-sm font-medium outline-none transition focus:border-[#EA580C] focus:bg-white"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="mb-1.5 block text-xs font-bold text-[#292524]"
            >
              Password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-[#78716C]" />
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full rounded-2xl border border-[#E7DECE] bg-[#FBF7F0] py-3 pl-10 pr-11 text-sm font-medium outline-none transition focus:border-[#EA580C] focus:bg-white"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3.5 top-3 text-[#78716C] hover:text-[#1C1917] cursor-pointer"
                aria-label="Toggle password visibility"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-2xl bg-[#1C1917] py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#EA580C] disabled:opacity-60 cursor-pointer"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="mt-6 rounded-2xl border border-[#F3EAD8] bg-[#FBF7F0] p-4 text-xs text-[#57534E]">
          <p className="font-bold text-[#1C1917]">Seeded Development Accounts</p>
          <p className="mt-1">Passenger: passenger@cloudbus.com / Pass@123</p>
          <p>Admin: admin@cloudbus.com / Admin@123</p>
        </div>

        <p className="mt-5 text-center text-sm text-[#57534E]">
          New to CloudBus?{' '}
          <Link to="/register" className="font-bold text-[#EA580C] hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  )
}
