import client from './client'

export const getFuel = (params) => client.get('/fuel', { params })
export const getFuelById = (id) => client.get(`/fuel/${id}`)
export const createFuel = (data) => client.post('/fuel', data)
export const updateFuel = (id, data) => client.patch(`/fuel/${id}`, data)
export const deleteFuel = (id) => client.delete(`/fuel/${id}`)
