import client from './client'

export const clockIn = (data) => client.post('/attendance/clock-in', data)
export const clockOut = (data) => client.post('/attendance/clock-out', data)
export const getTodayAttendance = (siteId) => client.get(`/attendance/today/${siteId}`)
