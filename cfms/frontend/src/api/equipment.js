import client from './client'

export const getEquipment = (params) => client.get('/equipment', { params })
export const getEquipmentById = (id) => client.get(`/equipment/${id}`)
export const getEquipmentMaintenance = (id) => client.get(`/equipment/${id}/maintenance`)
export const getEquipmentFuel = (id) => client.get(`/equipment/${id}/fuel`)
export const getEquipmentExpenses = (id) => client.get(`/equipment/${id}/expenses`)
export const getEquipmentInsurance = (id) => client.get(`/equipment/${id}/insurance`)
export const createEquipment = (data) => client.post('/equipment', data)
export const updateEquipment = (id, data) => client.patch(`/equipment/${id}`, data)
export const deleteEquipment = (id) => client.delete(`/equipment/${id}`)
