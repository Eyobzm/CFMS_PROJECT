import client from './client'

export const getVendors = (params) => client.get('/vendors', { params })
export const getVendorById = (id) => client.get(`/vendors/${id}`)
export const createVendor = (data) => client.post('/vendors', data)
export const updateVendor = (id, data) => client.patch(`/vendors/${id}`, data)
export const deleteVendor = (id) => client.delete(`/vendors/${id}`)
