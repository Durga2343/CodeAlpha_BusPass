import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { authService } from '../services/authService'

const AuthContext = createContext(null)

function readStoredUser() {
  try {
    const raw = localStorage.getItem('cloudbus_user')
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredUser)
  const [token, setToken] = useState(() => localStorage.getItem('cloudbus_token'))
  const [initializing, setInitializing] = useState(Boolean(localStorage.getItem('cloudbus_token')))

  const clearSession = useCallback(() => {
    localStorage.removeItem('cloudbus_token')
    localStorage.removeItem('cloudbus_user')
    setToken(null)
    setUser(null)
  }, [])

  const saveSession = useCallback((nextToken, nextUser) => {
    localStorage.setItem('cloudbus_token', nextToken)
    localStorage.setItem('cloudbus_user', JSON.stringify(nextUser))
    setToken(nextToken)
    setUser(nextUser)
  }, [])

  useEffect(() => {
    const handleUnauthorized = () => clearSession()
    window.addEventListener('cloudbus:unauthorized', handleUnauthorized)
    return () => window.removeEventListener('cloudbus:unauthorized', handleUnauthorized)
  }, [clearSession])

  useEffect(() => {
    let active = true
    async function hydrateSession() {
      if (!token) {
        setInitializing(false)
        return
      }
      try {
        const res = await authService.getProfile()
        if (active && res?.user) {
          localStorage.setItem('cloudbus_user', JSON.stringify(res.user))
          setUser(res.user)
        }
      } catch {
        if (active) clearSession()
      } finally {
        if (active) setInitializing(false)
      }
    }
    hydrateSession()
    return () => {
      active = false
    }
  }, [token, clearSession])

  const login = useCallback(
    async ({ email, password }) => {
      const res = await authService.login({ email, password })
      saveSession(res.token, res.user)
      return res.user
    },
    [saveSession],
  )

  const register = useCallback(
    async ({ name, email, phone, password }) => {
      const res = await authService.register({ name, email, phone, password })
      saveSession(res.token, res.user)
      return res.user
    },
    [saveSession],
  )

  const logout = useCallback(() => {
    clearSession()
  }, [clearSession])

  const value = useMemo(
    () => ({
      user,
      token,
      initializing,
      isAuthenticated: Boolean(user && token),
      isAdmin: user?.role === 'admin',
      login,
      register,
      logout,
    }),
    [user, token, initializing, login, register, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
