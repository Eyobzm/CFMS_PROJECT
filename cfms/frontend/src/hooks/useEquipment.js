import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import * as api from '@/api/equipment'

export const useEquipment = (params) =>
  useQuery({ queryKey: ['equipment', params], queryFn: () => api.getEquipment(params).then((r) => r.data) })

export const useEquipmentById = (id) =>
  useQuery({
    queryKey: ['equipment', id],
    queryFn: () => api.getEquipmentById(id).then((r) => r.data),
    enabled: !!id,
  })

export const useEquipmentMaintenance = (id) =>
  useQuery({
    queryKey: ['equipment', id, 'maintenance'],
    queryFn: () => api.getEquipmentMaintenance(id).then((r) => r.data),
    enabled: !!id,
  })

export const useEquipmentFuel = (id) =>
  useQuery({
    queryKey: ['equipment', id, 'fuel'],
    queryFn: () => api.getEquipmentFuel(id).then((r) => r.data),
    enabled: !!id,
  })

export const useEquipmentExpenses = (id) =>
  useQuery({
    queryKey: ['equipment', id, 'expenses'],
    queryFn: () => api.getEquipmentExpenses(id).then((r) => r.data),
    enabled: !!id,
  })

export const useEquipmentInsurance = (id) =>
  useQuery({
    queryKey: ['equipment', id, 'insurance'],
    queryFn: () => api.getEquipmentInsurance(id).then((r) => r.data),
    enabled: !!id,
  })

export const useCreateEquipment = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: api.createEquipment,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['equipment'] }),
  })
}

export const useUpdateEquipment = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }) => api.updateEquipment(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['equipment'] }),
  })
}

export const useDeleteEquipment = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: api.deleteEquipment,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['equipment'] }),
  })
}
