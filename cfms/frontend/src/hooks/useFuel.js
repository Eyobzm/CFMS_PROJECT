import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import * as api from '@/api/fuel'

export const useFuel = (params) =>
  useQuery({ queryKey: ['fuel', params], queryFn: () => api.getFuel(params).then((r) => r.data) })

export const useCreateFuel = () => {
  const qc = useQueryClient()
  return useMutation({ mutationFn: api.createFuel, onSuccess: () => qc.invalidateQueries({ queryKey: ['fuel'] }) })
}

export const useUpdateFuel = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }) => api.updateFuel(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['fuel'] }),
  })
}

export const useDeleteFuel = () => {
  const qc = useQueryClient()
  return useMutation({ mutationFn: api.deleteFuel, onSuccess: () => qc.invalidateQueries({ queryKey: ['fuel'] }) })
}
