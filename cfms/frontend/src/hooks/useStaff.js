import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import * as api from '@/api/staff'

export const useStaff = (params) =>
  useQuery({ queryKey: ['staff', params], queryFn: () => api.getStaff(params).then((r) => r.data) })

export const useStaffById = (id) =>
  useQuery({ queryKey: ['staff', id], queryFn: () => api.getStaffById(id).then((r) => r.data), enabled: !!id })

export const useCreateStaff = () => {
  const qc = useQueryClient()
  return useMutation({ mutationFn: api.createStaff, onSuccess: () => qc.invalidateQueries({ queryKey: ['staff'] }) })
}

export const useUpdateStaff = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }) => api.updateStaff(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['staff'] }),
  })
}

export const useDeleteStaff = () => {
  const qc = useQueryClient()
  return useMutation({ mutationFn: api.deleteStaff, onSuccess: () => qc.invalidateQueries({ queryKey: ['staff'] }) })
}

export const useUploadStaffPhoto = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, file }) => api.uploadStaffPhoto(id, file),
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: ['staff'] })
      qc.invalidateQueries({ queryKey: ['staff', String(vars.id)] })
    },
  })
}
