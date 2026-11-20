import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import * as api from '@/api/sites'

export const useSites = (params) =>
  useQuery({ queryKey: ['sites', params], queryFn: () => api.getSites(params).then((r) => r.data) })

export const useSiteById = (id) =>
  useQuery({ queryKey: ['sites', id], queryFn: () => api.getSiteById(id).then((r) => r.data), enabled: !!id })

export const useCreateSite = () => {
  const qc = useQueryClient()
  return useMutation({ mutationFn: api.createSite, onSuccess: () => qc.invalidateQueries({ queryKey: ['sites'] }) })
}

export const useUpdateSite = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }) => api.updateSite(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['sites'] }),
  })
}

export const useDeleteSite = () => {
  const qc = useQueryClient()
  return useMutation({ mutationFn: api.deleteSite, onSuccess: () => qc.invalidateQueries({ queryKey: ['sites'] }) })
}
