import client from './client'

export const getSites = (params) => client.get('/sites', { params })
export const getSiteById = (id) => client.get(`/sites/${id}`)
export const createSite = (data) => client.post('/sites', data)
export const updateSite = (id, data) => client.patch(`/sites/${id}`, data)
export const deleteSite = (id) => client.delete(`/sites/${id}`)
