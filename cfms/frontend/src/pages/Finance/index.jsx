import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import PageHeader from '@/components/shared/PageHeader'
import DataTable from '@/components/shared/DataTable'
import StatusBadge from '@/components/shared/StatusBadge'
import ConfirmDialog from '@/components/shared/ConfirmDialog'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select } from '@/components/ui/select'
import { Card, CardContent } from '@/components/ui/card'
import {
  useClientPayments, useVendorPayments, useOperationalFunds, useSiteBudgets,
  useCreateClientPayment, useCreateVendorPayment, useCreateOperationalFund, useCreateSiteBudget,
  useApproveFund, useRejectFund, useDeleteClientPayment, useDeleteVendorPayment, useDeleteSiteBudget,
} from '@/hooks/useFinance'
import { useSites } from '@/hooks/useSites'
import { useVendors } from '@/hooks/useVendors'
import { useAuth } from '@/context/AuthContext'
import { canManageFinance } from '@/lib/roles'
import { useToast } from '@/components/ui/toast'
import { formatCurrency, formatDate } from '@/lib/utils'
import { Loader2 } from 'lucide-react'

const paymentSchema = z.object({
  Payment_Number: z.string().min(1),
  Payment_Date: z.string().min(1),
  Amount: z.coerce.number().min(0),
  Payment_Method: z.string().min(1),
  SiteID: z.coerce.number().optional(),
  VendorID: z.coerce.number().optional(),
})

const fundSchema = z.object({
  Request_Number: z.string().min(1),
  Request_Date: z.string().min(1),
  Requested_By_StaffID: z.coerce.number().min(1),
  SiteID: z.coerce.number().optional().nullable(),
  Purpose: z.string().min(1),
  Requested_Amount: z.coerce.number().min(0),
  Status: z.string().default('Pending_Approval'),
})

const budgetSchema = z.object({
  Budget_Number: z.string().min(1),
  SiteID: z.coerce.number().min(1),
  Budget_Category: z.string().min(1),
  Fiscal_Year: z.coerce.number().min(2020),
  Allocated_Amount: z.coerce.number().min(0),
})

export default function FinancePage() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [dialog, setDialog] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)

  const { data: clientPayments, isLoading: loadingClient } = useClientPayments({ page_size: 100 })
  const { data: vendorPayments, isLoading: loadingVendor } = useVendorPayments({ page_size: 100 })
  const { data: funds, isLoading: loadingFunds } = useOperationalFunds({ page_size: 100 })
  const { data: budgets, isLoading: loadingBudgets } = useSiteBudgets({ page_size: 100 })
  const { data: sites } = useSites({ page_size: 100 })
  const { data: vendors } = useVendors({ page_size: 100 })

  const createClient = useCreateClientPayment()
  const createVendor = useCreateVendorPayment()
  const createFund = useCreateOperationalFund()
  const createBudget = useCreateSiteBudget()
  const approveFund = useApproveFund()
  const rejectFund = useRejectFund()
  const deleteClient = useDeleteClientPayment()
  const deleteVendor = useDeleteVendorPayment()
  const deleteBudget = useDeleteSiteBudget()

  const form = useForm()

  const openCreate = (type) => {
    form.reset({
      Payment_Number: `${type.toUpperCase()}-${Date.now()}`,
      Payment_Date: new Date().toISOString().split('T')[0],
      Payment_Method: 'Bank_Transfer',
      Amount: 0,
    })
    setDialog(type)
  }

  const onSubmit = async (data) => {
    try {
      if (dialog === 'client') { await createClient.mutateAsync({ ...data, SiteID: data.SiteID }); toast({ title: 'Client payment created' }) }
      else if (dialog === 'vendor') { await createVendor.mutateAsync({ ...data, VendorID: data.VendorID }); toast({ title: 'Vendor payment created' }) }
      else if (dialog === 'fund') {
        await createFund.mutateAsync({ ...data, Requested_By_StaffID: user?.id, Status: 'Pending_Approval' })
        toast({ title: 'Fund request created' })
      }
      else if (dialog === 'budget') { await createBudget.mutateAsync(data); toast({ title: 'Budget created' }) }
      setDialog(null)
    } catch (err) { toast({ title: 'Error', description: err.parsed, variant: 'destructive' }) }
  }

  return (
    <>
      <PageHeader title="Finance" subtitle="Payments, funds, and site budgets" />
      <Tabs defaultValue="client">
        <TabsList>
          <TabsTrigger value="client">Client Payments</TabsTrigger>
          <TabsTrigger value="vendor">Vendor Payments</TabsTrigger>
          <TabsTrigger value="funds">Operational Funds</TabsTrigger>
          <TabsTrigger value="budgets">Site Budgets</TabsTrigger>
        </TabsList>

        <TabsContent value="client">
          {canManageFinance(user?.role) && <Button className="mb-4" onClick={() => openCreate('client')}>Add Client Payment</Button>}
          <DataTable loading={loadingClient} data={clientPayments?.items || []} columns={[
            { accessorKey: 'Payment_Number', header: 'Number' },
            { id: 'site', header: 'Site', accessorFn: (r) => r.site?.Site_Name },
            { accessorKey: 'Payment_Date', header: 'Date', cell: ({ getValue }) => formatDate(getValue()) },
            { accessorKey: 'Amount', header: 'Amount', cell: ({ getValue }) => formatCurrency(getValue()) },
            { accessorKey: 'Status', header: 'Status', cell: ({ getValue }) => <StatusBadge status={getValue()} /> },
            { id: 'del', header: '', cell: ({ row }) => canManageFinance(user?.role) && (
              <Button variant="ghost" size="sm" onClick={() => setDeleteTarget({ type: 'client', id: row.original.PaymentID })}>Delete</Button>
            )},
          ]} />
        </TabsContent>

        <TabsContent value="vendor">
          {canManageFinance(user?.role) && <Button className="mb-4" onClick={() => openCreate('vendor')}>Add Vendor Payment</Button>}
          <DataTable loading={loadingVendor} data={vendorPayments?.items || []} columns={[
            { accessorKey: 'Payment_Number', header: 'Number' },
            { id: 'vendor', header: 'Vendor', accessorFn: (r) => r.vendor?.Vendor_Name },
            { accessorKey: 'Payment_Date', header: 'Date', cell: ({ getValue }) => formatDate(getValue()) },
            { accessorKey: 'Amount', header: 'Amount', cell: ({ getValue }) => formatCurrency(getValue()) },
            { accessorKey: 'Status', header: 'Status', cell: ({ getValue }) => <StatusBadge status={getValue()} /> },
          ]} />
        </TabsContent>

        <TabsContent value="funds">
          <Button className="mb-4" onClick={() => { form.reset({ Request_Number: `OFUND-${Date.now()}`, Request_Date: new Date().toISOString().split('T')[0], Requested_By_StaffID: user?.id, Purpose: '', Requested_Amount: 0, Status: 'Pending_Approval' }); setDialog('fund') }}>New Fund Request</Button>
          <div className="space-y-3">
            {(funds?.items || []).map((f) => (
              <Card key={f.RequestID} className="shadow-sm">
                <CardContent className="flex items-center justify-between p-4">
                  <div>
                    <p className="font-medium">{f.Request_Number}</p>
                    <p className="text-sm text-muted-foreground">{f.Purpose}</p>
                    <p className="text-sm">{formatCurrency(f.Requested_Amount)} · {formatDate(f.Request_Date)}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={f.Status} />
                    {canManageFinance(user?.role) && f.Status === 'Pending_Approval' && (
                      <>
                        <Button size="sm" onClick={async () => { await approveFund.mutateAsync({ id: f.RequestID, data: {} }); toast({ title: 'Approved' }) }}>Approve</Button>
                        <Button size="sm" variant="destructive" onClick={async () => { await rejectFund.mutateAsync({ id: f.RequestID, data: { rejection_reason: 'Insufficient justification' } }); toast({ title: 'Rejected' }) }}>Reject</Button>
                      </>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="budgets">
          {canManageFinance(user?.role) && <Button className="mb-4" onClick={() => { form.reset({ Budget_Number: `BUD-${Date.now()}`, Fiscal_Year: 2026, Allocated_Amount: 0, Budget_Category: 'Fuel' }); setDialog('budget') }}>Add Budget</Button>}
          <div className="space-y-4">
            {(budgets?.items || []).map((b) => (
              <Card key={b.BudgetID} className="shadow-sm">
                <CardContent className="p-4">
                  <div className="mb-2 flex justify-between">
                    <span className="font-medium">{b.Budget_Category.replace(/_/g, ' ')} — {b.site?.Site_Name}</span>
                    <span>FY {b.Fiscal_Year}</span>
                  </div>
                  <div className="mb-2 h-3 overflow-hidden rounded-full bg-muted">
                    <div className="h-full bg-primary transition-all" style={{ width: `${Math.min(100, (Number(b.Spent_To_Date) / Number(b.Allocated_Amount || 1)) * 100)}%` }} />
                  </div>
                  <div className="flex justify-between text-sm text-muted-foreground">
                    <span>Allocated: {formatCurrency(b.Allocated_Amount)}</span>
                    <span>Spent: {formatCurrency(b.Spent_To_Date)}</span>
                    <span>Remaining: {formatCurrency(b.Remaining_Balance)}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      <Dialog open={!!dialog} onOpenChange={() => setDialog(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Create {dialog} record</DialogTitle></DialogHeader>
          <form onSubmit={(e) => { e.preventDefault(); onSubmit(form.getValues()) }} className="space-y-4">
            {dialog === 'client' && (
              <div><Label>Site</Label><Select {...form.register('SiteID')}><option value="">Select...</option>
                {sites?.items?.map((s) => <option key={s.SiteID} value={s.SiteID}>{s.Site_Name}</option>)}
              </Select></div>
            )}
            {dialog === 'vendor' && (
              <div><Label>Vendor</Label><Select {...form.register('VendorID')}><option value="">Select...</option>
                {vendors?.items?.map((v) => <option key={v.VendorID} value={v.VendorID}>{v.Vendor_Name}</option>)}
              </Select></div>
            )}
            {dialog === 'budget' && (
              <>
                <div><Label>Site</Label><Select {...form.register('SiteID')}><option value="">Select...</option>
                  {sites?.items?.map((s) => <option key={s.SiteID} value={s.SiteID}>{s.Site_Name}</option>)}
                </Select></div>
                <div><Label>Category</Label><Select {...form.register('Budget_Category')}>
                  {['Equipment_Rental', 'Fuel', 'Maintenance', 'Labor', 'Transport', 'Materials', 'Administrative', 'Contingency', 'Other'].map((c) => (
                    <option key={c} value={c}>{c.replace(/_/g, ' ')}</option>
                  ))}
                </Select></div>
                <div><Label>Fiscal Year</Label><Input type="number" {...form.register('Fiscal_Year')} /></div>
                <div><Label>Allocated Amount</Label><Input type="number" {...form.register('Allocated_Amount')} /></div>
              </>
            )}
            {dialog === 'fund' && (
              <>
                <div><Label>Purpose</Label><Input {...form.register('Purpose')} /></div>
                <div><Label>Amount</Label><Input type="number" {...form.register('Requested_Amount')} /></div>
              </>
            )}
            {dialog !== 'fund' && dialog !== 'budget' && (
              <>
                <div><Label>Number</Label><Input {...form.register('Payment_Number')} /></div>
                <div><Label>Date</Label><Input type="date" {...form.register('Payment_Date')} /></div>
                <div><Label>Amount</Label><Input type="number" {...form.register('Amount')} /></div>
                <div><Label>Method</Label><Select {...form.register('Payment_Method')}>
                  {['Bank_Transfer', 'Cash', 'Cheque', 'Mobile_Money'].map((m) => <option key={m} value={m}>{m.replace(/_/g, ' ')}</option>)}
                </Select></div>
              </>
            )}
            <Button type="submit" disabled={createClient.isPending}>
              {(createClient.isPending || createVendor.isPending) && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Save
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog open={!!deleteTarget} onOpenChange={() => setDeleteTarget(null)} title="Delete"
        description="Delete this record?" onConfirm={async () => {
          if (deleteTarget.type === 'client') await deleteClient.mutateAsync(deleteTarget.id)
          setDeleteTarget(null); toast({ title: 'Deleted' })
        }} />
    </>
  )
}
