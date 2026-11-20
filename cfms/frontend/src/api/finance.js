import client from './client'

export const getClientPayments = (params) => client.get('/finance/client-payments', { params })
export const createClientPayment = (data) => client.post('/finance/client-payments', data)
export const updateClientPayment = (id, data) => client.patch(`/finance/client-payments/${id}`, data)
export const deleteClientPayment = (id) => client.delete(`/finance/client-payments/${id}`)

export const getVendorPayments = (params) => client.get('/finance/vendor-payments', { params })
export const createVendorPayment = (data) => client.post('/finance/vendor-payments', data)
export const updateVendorPayment = (id, data) => client.patch(`/finance/vendor-payments/${id}`, data)
export const deleteVendorPayment = (id) => client.delete(`/finance/vendor-payments/${id}`)

export const getOperationalFunds = (params) => client.get('/finance/operational-funds', { params })
export const createOperationalFund = (data) => client.post('/finance/operational-funds', data)
export const updateOperationalFund = (id, data) => client.patch(`/finance/operational-funds/${id}`, data)
export const approveFund = (id, data) => client.post(`/finance/operational-funds/${id}/approve`, data)
export const rejectFund = (id, data) => client.post(`/finance/operational-funds/${id}/reject`, data)
export const disburseFund = (id) => client.post(`/finance/operational-funds/${id}/disburse`)
export const deleteOperationalFund = (id) => client.delete(`/finance/operational-funds/${id}`)

export const getSiteBudgets = (params) => client.get('/finance/site-budgets', { params })
export const createSiteBudget = (data) => client.post('/finance/site-budgets', data)
export const updateSiteBudget = (id, data) => client.patch(`/finance/site-budgets/${id}`, data)
export const deleteSiteBudget = (id) => client.delete(`/finance/site-budgets/${id}`)

export const getExpenses = (params) => client.get('/finance/expenses', { params })
