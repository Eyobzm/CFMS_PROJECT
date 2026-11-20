import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import * as api from '@/api/vendors'

export const useVendors = (params) =>
  useQuery({ queryKey: ['vendors', params], queryFn: () => api.getVendors(params).then((r) => r.data) })

export const useVendorById = (id) =>
  useQuery({ queryKey: ['vendors', id], queryFn: () => api.getVendorById(id).then((r) => r.data), enabled: !!id })

export const useCreateVendor = () => {
  const qc = useQueryClient()
  return useMutation({ mutationFn: api.createVendor, onSuccess: () => qc.invalidateQueries({ queryKey: ['vendors'] }) })
}

export const useUpdateVendor = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }) => api.updateVendor(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['vendors'] }),
  })
}

export const useDeleteVendor = () => {
  const qc = useQueryClient()
  return useMutation({ mutationFn: api.deleteVendor, onSuccess: () => qc.invalidateQueries({ queryKey: ['vendors'] }) })
}
