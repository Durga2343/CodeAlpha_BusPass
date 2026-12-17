import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { busService } from '../services/busService'
import { todayISO } from '../utils/formatters'

const BookingContext = createContext(null)

export function BookingProvider({ children }) {
  const [searchCriteria, setSearchCriteria] = useState({
    source: 'Hyderabad',
    destination: 'Bengaluru',
    date: todayISO(),
  })
  const [routes, setRoutes] = useState([])
  const [lastBooking, setLastBooking] = useState(null)

  const fetchRoutes = useCallback(async () => {
    try {
      const data = await busService.getRoutes()
      setRoutes(data.routes || [])
      return data.routes || []
    } catch {
      return []
    }
  }, [])

  const value = useMemo(
    () => ({
      searchCriteria,
      setSearchCriteria,
      routes,
      setRoutes,
      fetchRoutes,
      lastBooking,
      setLastBooking,
    }),
    [searchCriteria, routes, fetchRoutes, lastBooking],
  )

  return <BookingContext.Provider value={value}>{children}</BookingContext.Provider>
}

export function useBooking() {
  const ctx = useContext(BookingContext)
  if (!ctx) throw new Error('useBooking must be used within BookingProvider')
  return ctx
}
