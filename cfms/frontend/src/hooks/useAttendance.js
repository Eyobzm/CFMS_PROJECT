import { useMutation, useQuery } from '@tanstack/react-query'
import * as api from '@/api/attendance'

export const useClockIn = () => useMutation({ mutationFn: api.clockIn })
export const useClockOut = () => useMutation({ mutationFn: api.clockOut })

export const useTodayAttendance = (siteId) =>
  useQuery({
    queryKey: ['attendance', 'today', siteId],
    queryFn: () => api.getTodayAttendance(siteId).then((r) => r.data),
    enabled: !!siteId,
    refetchInterval: 30000,
  })
