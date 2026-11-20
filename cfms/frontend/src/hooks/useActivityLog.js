import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import * as api from '@/api/activityLog'

export const useActivityLogs = (params) =>
  useQuery({ queryKey: ['activity-log', params], queryFn: () => api.getActivityLogs(params).then((r) => r.data) })

export const useCreateActivityLog = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: api.createActivityLog,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['activity-log'] }),
  })
}

export const useUpdateActivityLog = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }) => api.updateActivityLog(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['activity-log'] }),
  })
}

export const useDeleteActivityLog = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: api.deleteActivityLog,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['activity-log'] }),
  })
}
