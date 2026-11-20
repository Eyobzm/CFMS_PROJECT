import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import * as api from '@/api/finance'

export const useClientPayments = (params) =>
  useQuery({
    queryKey: ['client-payments', params],
    queryFn: () => api.getClientPayments(params).then((r) => r.data),
  })

export const useVendorPayments = (params) =>
  useQuery({
    queryKey: ['vendor-payments', params],
    queryFn: () => api.getVendorPayments(params).then((r) => r.data),
  })

export const useOperationalFunds = (params) =>
  useQuery({
    queryKey: ['operational-funds', params],
    queryFn: () => api.getOperationalFunds(params).then((r) => r.data),
  })

export const useSiteBudgets = (params) =>
  useQuery({
    queryKey: ['site-budgets', params],
    queryFn: () => api.getSiteBudgets(params).then((r) => r.data),
  })

export const useCreateClientPayment = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: api.createClientPayment,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['client-payments'] }),
  })
}

export const useCreateVendorPayment = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: api.createVendorPayment,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['vendor-payments'] }),
  })
}

export const useCreateOperationalFund = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: api.createOperationalFund,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['operational-funds'] }),
  })
}

export const useCreateSiteBudget = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: api.createSiteBudget,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['site-budgets'] }),
  })
}

export const useApproveFund = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }) => api.approveFund(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['operational-funds'] }),
  })
}

export const useRejectFund = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }) => api.rejectFund(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['operational-funds'] }),
  })
}

export const useDeleteClientPayment = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: api.deleteClientPayment,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['client-payments'] }),
  })
}

export const useDeleteVendorPayment = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: api.deleteVendorPayment,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['vendor-payments'] }),
  })
}

export const useDeleteSiteBudget = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: api.deleteSiteBudget,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['site-budgets'] }),
  })
}
