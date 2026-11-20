import client from './client'

export const getStaff = (params) => client.get('/staff', { params })
export const getStaffById = (id) => client.get(`/staff/${id}`)
export const createStaff = (data) => client.post('/staff', data)
export const updateStaff = (id, data) => client.patch(`/staff/${id}`, data)
export const deleteStaff = (id) => client.delete(`/staff/${id}`)

export const uploadStaffPhoto = (id, file) => {
  const form = new FormData()
  form.append('file', file)
  return client.post(`/staff/${id}/photo`, form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
}
