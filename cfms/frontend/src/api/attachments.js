import client from './client'

export const getAttachments = (params) => client.get('/attachments', { params })
export const createAttachment = (data) => client.post('/attachments', data)
export const updateAttachment = (id, data) => client.patch(`/attachments/${id}`, data)
export const deleteAttachment = (id) => client.delete(`/attachments/${id}`)
