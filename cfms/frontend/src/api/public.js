import client from './client'

export const getPublicStats = () => client.get('/public/stats')
export const getPublicMachinery = (params) => client.get('/public/machinery', { params })
export const submitContact = (data) => client.post('/public/contact', data)
export const submitInquiry = (data) => client.post('/public/inquiries', data)
