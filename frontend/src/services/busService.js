import api from './api'

export const busService = {
  async searchBuses(params = {}) {
    const { data } = await api.get('/buses', { params })
    return data
  },

  async getBusDetails(id, date) {
    const { data } = await api.get(`/buses/${id}`, {
      params: date ? { date } : {},
    })
    return data
  },

  async getRoutes() {
    const { data } = await api.get('/buses/routes')
    return data
  },

  async createBus(payload) {
    const { data } = await api.post('/buses', payload)
    return data
  },

  async updateBus(id, payload) {
    const { data } = await api.put(`/buses/${id}`, payload)
    return data
  },

  async deleteBus(id) {
    const { data } = await api.delete(`/buses/${id}`)
    return data
  },

  async createRoute(payload) {
    const { data } = await api.post('/buses/routes', payload)
    return data
  },

  async deleteRoute(id) {
    const { data } = await api.delete(`/buses/routes/${id}`)
    return data
  },
}

