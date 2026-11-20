import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Eye, Pencil, Trash2 } from 'lucide-react'
import PageHeader from '@/components/shared/PageHeader'
import DataTable from '@/components/shared/DataTable'
import StatusBadge from '@/components/shared/StatusBadge'
import ConfirmDialog from '@/components/shared/ConfirmDialog'
import VendorForm from './Form'
import { useVendors, useDeleteVendor } from '@/hooks/useVendors'
import { useAuth } from '@/context/AuthContext'
import { canCreate } from '@/lib/roles'
import { useToast } from '@/components/ui/toast'
import { Button } from '@/components/ui/button'
import { formatCurrency } from '@/lib/utils'

export default function VendorsList() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [formOpen, setFormOpen] = useState(false)
  const [editItem, setEditItem] = useState(null)
  const [deleteId, setDeleteId] = useState(null)
  const { data, isLoading } = useVendors({ page_size: 100 })
  const deleteMutation = useDeleteVendor()

  const columns = useMemo(() => [
    { accessorKey: 'Vendor_Name', header: 'Name' },
    { accessorKey: 'Contact_Person', header: 'Contact' },
    { accessorKey: 'Contact_Phone', header: 'Phone' },
    { accessorKey: 'Outstanding_Balance', header: 'Balance', cell: ({ getValue }) => formatCurrency(getValue()) },
    { accessorKey: 'Status', header: 'Status', cell: ({ getValue }) => <StatusBadge status={getValue()} /> },
    {
      id: 'actions', header: 'Actions',
      cell: ({ row }) => (
        <div className="flex gap-1">
          <Link to={`/vendors/${row.original.VendorID}`}><Button variant="ghost" size="icon"><Eye className="h-4 w-4" /></Button></Link>
          {canCreate(user?.role) && (
            <>
              <Button variant="ghost" size="icon" onClick={() => { setEditItem(row.original); setFormOpen(true) }}><Pencil className="h-4 w-4" /></Button>
              <Button variant="ghost" size="icon" onClick={() => setDeleteId(row.original.VendorID)}><Trash2 className="h-4 w-4 text-red-500" /></Button>
            </>
          )}
        </div>
      ),
    },
  ], [user])

  return (
    <>
      <PageHeader title="Vendors" subtitle="Suppliers and service providers" actionLabel="Add Vendor"
        onAction={() => { setEditItem(null); setFormOpen(true) }} actionHidden={!canCreate(user?.role)} />
      <DataTable columns={columns} data={data?.items || []} loading={isLoading} />
      <VendorForm open={formOpen} onOpenChange={setFormOpen} item={editItem} />
      <ConfirmDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)} title="Delete Vendor"
        onConfirm={async () => { await deleteMutation.mutateAsync(deleteId); toast({ title: 'Deleted' }); setDeleteId(null) }}
        loading={deleteMutation.isPending} description="Delete this vendor?" />
    </>
  )
}
