import client from './client'

export const getInventory = (params) => client.get('/inventory', { params })
export const getInventoryById = (id) => client.get(`/inventory/${id}`)
export const createInventory = (data) => client.post('/inventory', data)
export const updateInventory = (id, data) => client.patch(`/inventory/${id}`, data)
export const deleteInventory = (id) => client.delete(`/inventory/${id}`)
