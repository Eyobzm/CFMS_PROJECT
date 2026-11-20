import client from './client'

export const login = (data) => client.post('/auth/login', data)
export const getMe = () => client.get('/auth/me')
export const forgotPassword = (data) => client.post('/auth/forgot-password', data)
