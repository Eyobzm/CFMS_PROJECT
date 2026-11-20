import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import * as api from '@/api/inventory'

export const useInventory = (params) =>
  useQuery({ queryKey: ['inventory', params], queryFn: () => api.getInventory(params).then((r) => r.data) })

export const useCreateInventory = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: api.createInventory,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['inventory'] }),
  })
}

export const useUpdateInventory = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }) => api.updateInventory(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['inventory'] }),
  })
}

export const useDeleteInventory = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: api.deleteInventory,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['inventory'] }),
  })
}
