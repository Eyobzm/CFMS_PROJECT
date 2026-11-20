import { useMemo, useState } from 'react'
import { Pencil, Trash2 } from 'lucide-react'
import PageHeader from '@/components/shared/PageHeader'
import DataTable from '@/components/shared/DataTable'
import ConfirmDialog from '@/components/shared/ConfirmDialog'
import FuelForm from './Form'
import { useFuel, useDeleteFuel } from '@/hooks/useFuel'
import { useAuth } from '@/context/AuthContext'
import { canCreate } from '@/lib/roles'
import { useToast } from '@/components/ui/toast'
import { Button } from '@/components/ui/button'
import { formatCurrency, formatDate } from '@/lib/utils'

export default function FuelList() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [formOpen, setFormOpen] = useState(false)
  const [editItem, setEditItem] = useState(null)
  const [deleteId, setDeleteId] = useState(null)
  const { data, isLoading } = useFuel({ page_size: 100 })
  const deleteMutation = useDeleteFuel()

  const columns = useMemo(() => [
    { accessorKey: 'Fuel_Purchase_Number', header: 'Number' },
    { id: 'equip', header: 'Equipment', accessorFn: (r) => r.equipment?.Equipment_Code },
    { accessorKey: 'Purchase_Date', header: 'Date', cell: ({ getValue }) => formatDate(getValue()) },
    { accessorKey: 'Fuel_Type', header: 'Type' },
    { accessorKey: 'Quantity_Litres', header: 'Litres' },
    { accessorKey: 'Total_Cost', header: 'Cost', cell: ({ getValue }) => formatCurrency(getValue()) },
    {
      id: 'actions', header: 'Actions',
      cell: ({ row }) => canCreate(user?.role) && (
        <div className="flex gap-1">
          <Button variant="ghost" size="icon" onClick={() => { setEditItem(row.original); setFormOpen(true) }}><Pencil className="h-4 w-4" /></Button>
          <Button variant="ghost" size="icon" onClick={() => setDeleteId(row.original.FuelPurchaseID)}><Trash2 className="h-4 w-4 text-red-500" /></Button>
        </div>
      ),
    },
  ], [user])

  return (
    <>
      <PageHeader title="Fuel Purchases" subtitle="Track fuel and lubricant purchases" actionLabel="Add Purchase"
        onAction={() => { setEditItem(null); setFormOpen(true) }} actionHidden={!canCreate(user?.role)} />
      <DataTable columns={columns} data={data?.items || []} loading={isLoading} />
      <FuelForm open={formOpen} onOpenChange={setFormOpen} item={editItem} />
      <ConfirmDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)} title="Delete Fuel Record"
        onConfirm={async () => { await deleteMutation.mutateAsync(deleteId); toast({ title: 'Deleted' }); setDeleteId(null) }}
        loading={deleteMutation.isPending} description="Delete this fuel purchase record?" />
    </>
  )
}
