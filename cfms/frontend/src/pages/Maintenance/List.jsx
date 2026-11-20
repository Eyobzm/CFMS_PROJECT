import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Calendar, Pencil, Trash2 } from 'lucide-react'
import PageHeader from '@/components/shared/PageHeader'
import DataTable from '@/components/shared/DataTable'
import StatusBadge from '@/components/shared/StatusBadge'
import ConfirmDialog from '@/components/shared/ConfirmDialog'
import MaintenanceForm from './Form'
import { useMaintenance, useDeleteMaintenance } from '@/hooks/useMaintenance'
import { useAuth } from '@/context/AuthContext'
import { canCreate } from '@/lib/roles'
import { useToast } from '@/components/ui/toast'
import { Button } from '@/components/ui/button'
import { Select } from '@/components/ui/select'
import { formatDate } from '@/lib/utils'

export default function MaintenanceList() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [formOpen, setFormOpen] = useState(false)
  const [editItem, setEditItem] = useState(null)
  const [deleteId, setDeleteId] = useState(null)
  const [statusFilter, setStatusFilter] = useState('')
  const { data, isLoading } = useMaintenance({ page_size: 100, status: statusFilter || undefined })
  const deleteMutation = useDeleteMaintenance()

  const columns = useMemo(() => [
    { accessorKey: 'Schedule_Number', header: 'Number' },
    { id: 'equip', header: 'Equipment', accessorFn: (r) => r.equipment?.Equipment_Code },
    { accessorKey: 'Maintenance_Type', header: 'Type' },
    { accessorKey: 'Scheduled_Date', header: 'Date', cell: ({ getValue }) => formatDate(getValue()) },
    { accessorKey: 'Priority', header: 'Priority', cell: ({ getValue }) => <StatusBadge status={getValue()} /> },
    { accessorKey: 'Status', header: 'Status', cell: ({ getValue }) => <StatusBadge status={getValue()} /> },
    {
      id: 'actions', header: 'Actions',
      cell: ({ row }) => canCreate(user?.role) && (
        <div className="flex gap-1">
          <Button variant="ghost" size="icon" onClick={() => { setEditItem(row.original); setFormOpen(true) }}><Pencil className="h-4 w-4" /></Button>
          <Button variant="ghost" size="icon" onClick={() => setDeleteId(row.original.ScheduleID)}><Trash2 className="h-4 w-4 text-red-500" /></Button>
        </div>
      ),
    },
  ], [user])

  return (
    <>
      <PageHeader title="Maintenance" subtitle="Schedule and track equipment maintenance"
        actionLabel="Schedule Maintenance" onAction={() => { setEditItem(null); setFormOpen(true) }}
        actionHidden={!canCreate(user?.role)} />
      <div className="mb-4 flex gap-2">
        <Link to="/maintenance/calendar"><Button variant="outline"><Calendar className="mr-2 h-4 w-4" />Calendar View</Button></Link>
        <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="w-48">
          <option value="">All Statuses</option>
          {['Scheduled', 'In_Progress', 'Completed', 'Cancelled', 'Overdue'].map((s) => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}
        </Select>
      </div>
      <DataTable columns={columns} data={data?.items || []} loading={isLoading} />
      <MaintenanceForm open={formOpen} onOpenChange={setFormOpen} item={editItem} />
      <ConfirmDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)} title="Cancel Maintenance"
        onConfirm={async () => { await deleteMutation.mutateAsync(deleteId); toast({ title: 'Cancelled' }); setDeleteId(null) }}
        loading={deleteMutation.isPending} description="Cancel this maintenance schedule?" />
    </>
  )
}
