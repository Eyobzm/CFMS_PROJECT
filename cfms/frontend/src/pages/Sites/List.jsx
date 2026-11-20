import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Eye, Pencil, Trash2 } from 'lucide-react'
import PageHeader from '@/components/shared/PageHeader'
import DataTable from '@/components/shared/DataTable'
import StatusBadge from '@/components/shared/StatusBadge'
import ConfirmDialog from '@/components/shared/ConfirmDialog'
import SiteForm from './Form'
import { useSites, useDeleteSite } from '@/hooks/useSites'
import { useAuth } from '@/context/AuthContext'
import { canCreate } from '@/lib/roles'
import { useToast } from '@/components/ui/toast'
import { Button } from '@/components/ui/button'

export default function SitesList() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [formOpen, setFormOpen] = useState(false)
  const [editItem, setEditItem] = useState(null)
  const [deleteId, setDeleteId] = useState(null)
  const { data, isLoading } = useSites({ page_size: 100 })
  const deleteMutation = useDeleteSite()

  const columns = useMemo(() => [
    { accessorKey: 'Site_Code', header: 'Code' },
    { accessorKey: 'Site_Name', header: 'Name' },
    { accessorKey: 'Client_Name', header: 'Client' },
    { accessorKey: 'Site_Status', header: 'Status', cell: ({ getValue }) => <StatusBadge status={getValue()} /> },
    { id: 'manager', header: 'Manager', accessorFn: (r) => r.site_manager ? `${r.site_manager.First_Name} ${r.site_manager.Last_Name}` : '-' },
    {
      id: 'actions', header: 'Actions',
      cell: ({ row }) => (
        <div className="flex gap-1">
          <Link to={`/sites/${row.original.SiteID}`}><Button variant="ghost" size="icon"><Eye className="h-4 w-4" /></Button></Link>
          {canCreate(user?.role) && (
            <>
              <Button variant="ghost" size="icon" onClick={() => { setEditItem(row.original); setFormOpen(true) }}><Pencil className="h-4 w-4" /></Button>
              <Button variant="ghost" size="icon" onClick={() => setDeleteId(row.original.SiteID)}><Trash2 className="h-4 w-4 text-red-500" /></Button>
            </>
          )}
        </div>
      ),
    },
  ], [user])

  return (
    <>
      <PageHeader title="Sites" subtitle="Construction sites and projects" actionLabel="Add Site"
        onAction={() => { setEditItem(null); setFormOpen(true) }} actionHidden={!canCreate(user?.role)} />
      <DataTable columns={columns} data={data?.items || []} loading={isLoading} />
      <SiteForm open={formOpen} onOpenChange={setFormOpen} item={editItem} />
      <ConfirmDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)} title="Cancel Site"
        description="Mark this site as cancelled?" onConfirm={async () => {
          await deleteMutation.mutateAsync(deleteId); toast({ title: 'Site cancelled' }); setDeleteId(null)
        }} loading={deleteMutation.isPending} />
    </>
  )
}
