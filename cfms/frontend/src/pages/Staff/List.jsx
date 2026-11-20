import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Eye, Pencil, Trash2 } from 'lucide-react'
import PageHeader from '@/components/shared/PageHeader'
import DataTable from '@/components/shared/DataTable'
import StatusBadge from '@/components/shared/StatusBadge'
import ConfirmDialog from '@/components/shared/ConfirmDialog'
import StaffForm from './Form'
import { useStaff, useDeleteStaff } from '@/hooks/useStaff'
import { useAuth } from '@/context/AuthContext'
import { canCreate } from '@/lib/roles'
import { useToast } from '@/components/ui/toast'
import { Button } from '@/components/ui/button'

export default function StaffList() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [formOpen, setFormOpen] = useState(false)
  const [editItem, setEditItem] = useState(null)
  const [deleteId, setDeleteId] = useState(null)
  const { data, isLoading } = useStaff({ page_size: 100 })
  const deleteMutation = useDeleteStaff()

  const columns = useMemo(() => [
    { accessorKey: 'Employee_Number', header: 'Employee #' },
    { id: 'name', header: 'Name', accessorFn: (r) => `${r.First_Name} ${r.Last_Name}` },
    { accessorKey: 'Role', header: 'Role', cell: ({ getValue }) => <StatusBadge status={getValue()} /> },
    { accessorKey: 'Department', header: 'Department' },
    { accessorKey: 'Phone', header: 'Phone' },
    { accessorKey: 'Status', header: 'Status', cell: ({ getValue }) => <StatusBadge status={getValue()} /> },
    {
      id: 'actions', header: 'Actions',
      cell: ({ row }) => (
        <div className="flex gap-1">
          <Link to={`/staff/${row.original.StaffID}`}><Button variant="ghost" size="icon"><Eye className="h-4 w-4" /></Button></Link>
          {canCreate(user?.role) && (
            <>
              <Button variant="ghost" size="icon" onClick={() => { setEditItem(row.original); setFormOpen(true) }}><Pencil className="h-4 w-4" /></Button>
              <Button variant="ghost" size="icon" onClick={() => setDeleteId(row.original.StaffID)}><Trash2 className="h-4 w-4 text-red-500" /></Button>
            </>
          )}
        </div>
      ),
    },
  ], [user])

  return (
    <>
      <PageHeader title="Staff" subtitle="Employee directory" actionLabel="Add Staff"
        onAction={() => { setEditItem(null); setFormOpen(true) }} actionHidden={!canCreate(user?.role)} />
      <DataTable columns={columns} data={data?.items || []} loading={isLoading} />
      <StaffForm open={formOpen} onOpenChange={setFormOpen} item={editItem} />
      <ConfirmDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)} title="Deactivate Staff"
        description="Mark staff as inactive?" onConfirm={async () => {
          await deleteMutation.mutateAsync(deleteId); toast({ title: 'Staff deactivated' }); setDeleteId(null)
        }} loading={deleteMutation.isPending} />
    </>
  )
}
