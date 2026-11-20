import { useMemo, useState } from 'react'
import { Pencil, Trash2 } from 'lucide-react'
import PageHeader from '@/components/shared/PageHeader'
import DataTable from '@/components/shared/DataTable'
import ConfirmDialog from '@/components/shared/ConfirmDialog'
import InventoryForm from './Form'
import { useInventory, useDeleteInventory } from '@/hooks/useInventory'
import { useAuth } from '@/context/AuthContext'
import { canCreate } from '@/lib/roles'
import { useToast } from '@/components/ui/toast'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

export default function InventoryList() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [formOpen, setFormOpen] = useState(false)
  const [editItem, setEditItem] = useState(null)
  const [deleteId, setDeleteId] = useState(null)
  const { data, isLoading } = useInventory({ page_size: 100 })
  const deleteMutation = useDeleteInventory()

  const columns = useMemo(() => [
    { accessorKey: 'Part_Number', header: 'Part #' },
    { accessorKey: 'Part_Name', header: 'Name' },
    { accessorKey: 'Category', header: 'Category' },
    {
      id: 'stock',
      header: 'Stock / Min',
      cell: ({ row }) => {
        const low = Number(row.original.Current_Stock) < Number(row.original.Minimum_Level)
        return (
          <span className={cn(low && 'font-semibold text-red-600 dark:text-red-400')}>
            {row.original.Current_Stock} / {row.original.Minimum_Level}
            {low && <Badge className="ml-2 bg-red-100 text-red-700 dark:bg-red-950/50 dark:text-red-300">Reorder</Badge>}
          </span>
        )
      },
    },
    { id: 'supplier', header: 'Supplier', accessorFn: (r) => r.supplier?.Vendor_Name || '-' },
    {
      id: 'actions', header: 'Actions',
      cell: ({ row }) => canCreate(user?.role) && (
        <div className="flex gap-1">
          <Button variant="ghost" size="icon" onClick={() => { setEditItem(row.original); setFormOpen(true) }}><Pencil className="h-4 w-4" /></Button>
          <Button variant="ghost" size="icon" onClick={() => setDeleteId(row.original.PartID)}><Trash2 className="h-4 w-4 text-red-500" /></Button>
        </div>
      ),
    },
  ], [user])

  return (
    <>
      <PageHeader title="Inventory" subtitle="Parts and supplies stock management" actionLabel="Add Part"
        onAction={() => { setEditItem(null); setFormOpen(true) }} actionHidden={!canCreate(user?.role)} />
      <DataTable columns={columns} data={data?.items || []} loading={isLoading} />
      <InventoryForm open={formOpen} onOpenChange={setFormOpen} item={editItem} />
      <ConfirmDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)} title="Delete Part"
        onConfirm={async () => { await deleteMutation.mutateAsync(deleteId); toast({ title: 'Deleted' }); setDeleteId(null) }}
        loading={deleteMutation.isPending} description="Delete this inventory part?" />
    </>
  )
}
