import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Pencil, Trash2, Eye } from 'lucide-react'
import PageHeader from '@/components/shared/PageHeader'
import DataTable from '@/components/shared/DataTable'
import StatusBadge from '@/components/shared/StatusBadge'
import ConfirmDialog from '@/components/shared/ConfirmDialog'
import EquipmentForm from './Form'
import { useEquipment, useDeleteEquipment } from '@/hooks/useEquipment'
import { useAuth } from '@/context/AuthContext'
import { canCreate } from '@/lib/roles'
import { useToast } from '@/components/ui/toast'
import { Button } from '@/components/ui/button'

export default function EquipmentList() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [formOpen, setFormOpen] = useState(false)
  const [editItem, setEditItem] = useState(null)
  const [deleteId, setDeleteId] = useState(null)
  const { data, isLoading } = useEquipment({ page: 1, page_size: 100 })
  const deleteMutation = useDeleteEquipment()

  const columns = useMemo(() => [
    { accessorKey: 'Equipment_Code', header: 'Code' },
    { accessorKey: 'Category', header: 'Category' },
    {
      id: 'makeModel',
      header: 'Make/Model',
      accessorFn: (r) => `${r.Make || ''} ${r.Model || ''}`.trim(),
    },
    { accessorKey: 'Status', header: 'Status', cell: ({ getValue }) => <StatusBadge status={getValue()} /> },
    { id: 'site', header: 'Site', accessorFn: (r) => r.current_site?.Site_Name || '-' },
    { accessorKey: 'Engine_Hours', header: 'Engine Hours' },
    {
      id: 'actions',
      header: 'Actions',
      cell: ({ row }) => (
        <div className="flex gap-1">
          <Link to={`/equipment/${row.original.EquipmentID}`}>
            <Button variant="ghost" size="icon"><Eye className="h-4 w-4" /></Button>
          </Link>
          {canCreate(user?.role) && (
            <>
              <Button variant="ghost" size="icon" onClick={() => { setEditItem(row.original); setFormOpen(true) }}>
                <Pencil className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="icon" onClick={() => setDeleteId(row.original.EquipmentID)}>
                <Trash2 className="h-4 w-4 text-red-500" />
              </Button>
            </>
          )}
        </div>
      ),
    },
  ], [user])

  const handleDelete = async () => {
    try {
      await deleteMutation.mutateAsync(deleteId)
      toast({ title: 'Equipment retired' })
      setDeleteId(null)
    } catch (err) {
      toast({ title: 'Error', description: err.parsed, variant: 'destructive' })
    }
  }

  return (
    <>
      <PageHeader
        title="Equipment"
        subtitle="Manage fleet equipment and assignments"
        actionLabel="Add Equipment"
        onAction={() => { setEditItem(null); setFormOpen(true) }}
        actionHidden={!canCreate(user?.role)}
      />
      <DataTable columns={columns} data={data?.items || []} loading={isLoading} searchPlaceholder="Search equipment..." />
      <EquipmentForm open={formOpen} onOpenChange={setFormOpen} item={editItem} />
      <ConfirmDialog
        open={!!deleteId}
        onOpenChange={() => setDeleteId(null)}
        title="Retire Equipment"
        description="This will mark the equipment as retired. Continue?"
        onConfirm={handleDelete}
        loading={deleteMutation.isPending}
      />
    </>
  )
}
