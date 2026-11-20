import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import * as api from '@/api/maintenance'

export const useMaintenance = (params) =>
  useQuery({ queryKey: ['maintenance', params], queryFn: () => api.getMaintenance(params).then((r) => r.data) })

export const useMaintenanceById = (id) =>
  useQuery({
    queryKey: ['maintenance', id],
    queryFn: () => api.getMaintenanceById(id).then((r) => r.data),
    enabled: !!id,
  })

export const useCreateMaintenance = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: api.createMaintenance,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['maintenance'] }),
  })
}

export const useUpdateMaintenance = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }) => api.updateMaintenance(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['maintenance'] }),
  })
}

export const useDeleteMaintenance = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: api.deleteMaintenance,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['maintenance'] }),
  })
}
