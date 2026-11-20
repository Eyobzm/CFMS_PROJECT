import client from './client'

export const getDashboardSummary = () => client.get('/dashboard/summary')
export const getDashboardCharts = () => client.get('/dashboard/charts')
