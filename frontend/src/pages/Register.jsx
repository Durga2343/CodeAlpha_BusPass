import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Lock, Mail, Phone, User, UserPlus } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const updateField = (key, val) => setForm((prev) => ({ ...prev, [key]: val }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (form.name.trim().length < 2) {
      setError('Please enter your full name.')
      return
    }
    if (!/^[0-9+\-\s]{8,15}$/.test(form.phone.trim())) {
      setError('Please enter a valid phone number (8-15 digits).')
      return
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters long.')
      return
    }
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setLoading(true)
    setError('')
    try {
      await register({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        password: form.password,
      })
      navigate('/dashboard', { replace: true })
    } catch (err) {
      setError(err?.response?.data?.message || 'Registration failed. Please check your inputs.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto flex min-h-[78vh] max-w-md items-center px-4 py-12 animate-fade-up">
      <div className="w-full rounded-3xl border border-[#E7DECE] bg-white p-7 sm:p-8 shadow-lg shadow-[#1C1917]/5">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#EA580C]">
          <UserPlus className="h-4 w-4" />
          Passenger Registration
        </div>
        <h1 className="mt-2 font-display text-3xl font-bold text-[#1C1917]">Create your pass</h1>
        <p className="mt-1 text-sm text-[#57534E]">
          Book verified tickets and store all your digital bus passes in the cloud.
        </p>

        {error && (
          <div className="mt-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="reg-name" className="mb-1.5 block text-xs font-bold text-[#292524]">
              Full Name
            </label>
            <div className="relative">
              <User className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-[#78716C]" />
              <input
                id="reg-name"
                type="text"
                required
                value={form.name}
                onChange={(e) => updateField('name', e.target.value)}
                placeholder="Aarav Mehta"
                className="w-full rounded-2xl border border-[#E7DECE] bg-[#FBF7F0] py-3 pl-10 pr-4 text-sm font-medium outline-none transition focus:border-[#EA580C] focus:bg-white"
              />
            </div>
          </div>

          <div>
            <label htmlFor="reg-email" className="mb-1.5 block text-xs font-bold text-[#292524]">
              Email Address
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-[#78716C]" />
              <input
                id="reg-email"
                type="email"
                required
                value={form.email}
                onChange={(e) => updateField('email', e.target.value)}
                placeholder="aarav@example.com"
                className="w-full rounded-2xl border border-[#E7DECE] bg-[#FBF7F0] py-3 pl-10 pr-4 text-sm font-medium outline-none transition focus:border-[#EA580C] focus:bg-white"
              />
            </div>
          </div>

          <div>
            <label htmlFor="reg-phone" className="mb-1.5 block text-xs font-bold text-[#292524]">
              Phone Number
            </label>
            <div className="relative">
              <Phone className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-[#78716C]" />
              <input
                id="reg-phone"
                type="tel"
                required
                value={form.phone}
                onChange={(e) => updateField('phone', e.target.value)}
                placeholder="9876543210"
                className="w-full rounded-2xl border border-[#E7DECE] bg-[#FBF7F0] py-3 pl-10 pr-4 text-sm font-medium outline-none transition focus:border-[#EA580C] focus:bg-white"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="reg-pass" className="mb-1.5 block text-xs font-bold text-[#292524]">
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-[#78716C]" />
                <input
                  id="reg-pass"
                  type="password"
                  required
                  value={form.password}
                  onChange={(e) => updateField('password', e.target.value)}
                  placeholder="Min 6 chars"
                  className="w-full rounded-2xl border border-[#E7DECE] bg-[#FBF7F0] py-3 pl-10 pr-3 text-sm font-medium outline-none transition focus:border-[#EA580C] focus:bg-white"
                />
              </div>
            </div>
            <div>
              <label
                htmlFor="reg-confirm"
                className="mb-1.5 block text-xs font-bold text-[#292524]"
              >
                Confirm Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-[#78716C]" />
                <input
                  id="reg-confirm"
                  type="password"
                  required
                  value={form.confirmPassword}
                  onChange={(e) => updateField('confirmPassword', e.target.value)}
                  placeholder="Repeat password"
                  className="w-full rounded-2xl border border-[#E7DECE] bg-[#FBF7F0] py-3 pl-10 pr-3 text-sm font-medium outline-none transition focus:border-[#EA580C] focus:bg-white"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-2xl bg-[#EA580C] py-3.5 text-sm font-bold text-white shadow-md shadow-[#EA580C]/20 transition hover:bg-[#C2410C] disabled:opacity-60 cursor-pointer"
          >
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-[#57534E]">
          Already registered?{' '}
          <Link to="/login" className="font-bold text-[#EA580C] hover:underline">
            Sign in here
          </Link>
        </p>
      </div>
    </div>
  )
}
