import api from './api'

export const bookingService = {
  async createBooking(payload) {
    const { data } = await api.post('/bookings', payload)
    return data
  },

  async getMyBookings(params = {}) {
    const { data } = await api.get('/bookings/my', { params })
    return data
  },

  async getBookingById(bookingId) {
    const { data } = await api.get(`/bookings/${bookingId}`)
    return data
  },

  async cancelBooking(bookingId) {
    const { data } = await api.patch(`/bookings/${bookingId}/cancel`)
    return data
  },

  async verifyTicket(payload) {
    const { data } = await api.post('/bookings/verify', payload)
    return data
  },

  async getAdminStats() {
    const { data } = await api.get('/admin/stats')
    return data
  },

  async getAdminBookings(params = {}) {
    const { data } = await api.get('/admin/bookings', { params })
    return data
  },

  async getAdminUsers(params = {}) {
    const { data } = await api.get('/admin/users', { params })
    return data
  },

  async getAvailabilityMonitor(date) {
    const { data } = await api.get('/admin/availability', {
      params: date ? { date } : {},
    })
    return data
  },
}

