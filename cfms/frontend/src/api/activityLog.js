import client from './client'

export const getActivityLogs = (params) => client.get('/activity-log', { params })
export const getActivityLogById = (id) => client.get(`/activity-log/${id}`)
export const createActivityLog = (data) => client.post('/activity-log', data)
export const updateActivityLog = (id, data) => client.patch(`/activity-log/${id}`, data)
export const deleteActivityLog = (id) => client.delete(`/activity-log/${id}`)
