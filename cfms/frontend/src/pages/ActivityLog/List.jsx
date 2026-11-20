import { useMemo, useState } from 'react'
import { Pencil, Trash2 } from 'lucide-react'
import PageHeader from '@/components/shared/PageHeader'
import DataTable from '@/components/shared/DataTable'
import StatusBadge from '@/components/shared/StatusBadge'
import ConfirmDialog from '@/components/shared/ConfirmDialog'
import ActivityLogForm from './Form'
import { useActivityLogs, useDeleteActivityLog } from '@/hooks/useActivityLog'
import { useAuth } from '@/context/AuthContext'
import { canCreate } from '@/lib/roles'
import { useToast } from '@/components/ui/toast'
import { Button } from '@/components/ui/button'
import { formatDate } from '@/lib/utils'

export default function ActivityLogList() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [formOpen, setFormOpen] = useState(false)
  const [editItem, setEditItem] = useState(null)
  const [deleteId, setDeleteId] = useState(null)
  const { data, isLoading } = useActivityLogs({ page_size: 100 })
  const deleteMutation = useDeleteActivityLog()

  const columns = useMemo(() => [
    { accessorKey: 'Transaction_Number', header: 'Txn #' },
    { id: 'equip', header: 'Equipment', accessorFn: (r) => r.equipment?.Equipment_Code },
    { id: 'site', header: 'Site', accessorFn: (r) => r.site?.Site_Name },
    { id: 'operator', header: 'Operator', accessorFn: (r) => r.operator ? `${r.operator.First_Name} ${r.operator.Last_Name}` : '-' },
    { accessorKey: 'Activity_Date', header: 'Date', cell: ({ getValue }) => formatDate(getValue()) },
    { accessorKey: 'Is_Verified', header: 'Verified', cell: ({ getValue }) => <StatusBadge status={getValue() ? 'Confirmed' : 'Pending'} /> },
    {
      id: 'actions', header: 'Actions',
      cell: ({ row }) => canCreate(user?.role) && (
        <div className="flex gap-1">
          <Button variant="ghost" size="icon" onClick={() => { setEditItem(row.original); setFormOpen(true) }}><Pencil className="h-4 w-4" /></Button>
          <Button variant="ghost" size="icon" onClick={() => setDeleteId(row.original.LogID)}><Trash2 className="h-4 w-4 text-red-500" /></Button>
        </div>
      ),
    },
  ], [user])

  return (
    <>
      <PageHeader title="Activity Log" subtitle="Equipment usage and operations log" actionLabel="New Entry"
        onAction={() => { setEditItem(null); setFormOpen(true) }} actionHidden={!canCreate(user?.role)} />
      <DataTable columns={columns} data={data?.items || []} loading={isLoading} />
      <ActivityLogForm open={formOpen} onOpenChange={setFormOpen} item={editItem} />
      <ConfirmDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)} title="Delete Activity Log"
        onConfirm={async () => { await deleteMutation.mutateAsync(deleteId); toast({ title: 'Deleted' }); setDeleteId(null) }}
        loading={deleteMutation.isPending} description="Permanently delete this log entry?" />
    </>
  )
}
