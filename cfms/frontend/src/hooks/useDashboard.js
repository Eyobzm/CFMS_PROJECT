import { useQuery } from '@tanstack/react-query'
import { getDashboardCharts, getDashboardSummary } from '@/api/dashboard'

export const useDashboardSummary = () =>
  useQuery({ queryKey: ['dashboard', 'summary'], queryFn: () => getDashboardSummary().then((r) => r.data) })

export const useDashboardCharts = () =>
  useQuery({ queryKey: ['dashboard', 'charts'], queryFn: () => getDashboardCharts().then((r) => r.data) })
