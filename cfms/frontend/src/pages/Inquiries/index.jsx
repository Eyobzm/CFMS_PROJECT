import { useMemo, useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import client from '@/api/client'
import PageHeader from '@/components/shared/PageHeader'
import DataTable from '@/components/shared/DataTable'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import StatusBadge from '@/components/shared/StatusBadge'
import { formatDate } from '@/lib/utils'

const fetchInquiries = () => client.get('/inquiries/customers', { params: { page: 1, page_size: 100 } }).then((r) => r.data)
const fetchMessages = () => client.get('/inquiries/messages', { params: { page: 1, page_size: 100 } }).then((r) => r.data)

export default function InquiriesAdmin() {
  const [tab, setTab] = useState('inquiries')
  const qc = useQueryClient()

  const { data: inquiries, isLoading: loadingInq } = useQuery({
    queryKey: ['admin-inquiries'],
    queryFn: fetchInquiries,
    enabled: tab === 'inquiries',
  })

  const { data: messages, isLoading: loadingMsg } = useQuery({
    queryKey: ['admin-messages'],
    queryFn: fetchMessages,
    enabled: tab === 'messages',
  })

  const updateInquiry = useMutation({
    mutationFn: ({ id, status }) => client.patch(`/inquiries/customers/${id}`, { Status: status }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-inquiries'] }),
  })

  const updateMessage = useMutation({
    mutationFn: ({ id, status }) => client.patch(`/inquiries/messages/${id}`, { Status: status }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-messages'] }),
  })

  const inquiryColumns = useMemo(() => [
    { accessorKey: 'Full_Name', header: 'Name' },
    { accessorKey: 'Email', header: 'Email' },
    { accessorKey: 'Phone', header: 'Phone' },
    { accessorKey: 'Machine_Type', header: 'Machine' },
    { accessorKey: 'Status', header: 'Status', cell: ({ getValue }) => <StatusBadge status={getValue()} /> },
    { accessorKey: 'Created_At', header: 'Date', cell: ({ getValue }) => formatDate(getValue()) },
    {
      id: 'actions',
      header: 'Update',
      cell: ({ row }) => (
        <select
          className="rounded border px-2 py-1 text-xs"
          value={row.original.Status}
          onChange={(e) => updateInquiry.mutate({ id: row.original.InquiryID, status: e.target.value })}
        >
          {['New', 'Contacted', 'Quoted', 'Closed'].map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      ),
    },
  ], [updateInquiry])

  const messageColumns = useMemo(() => [
    { accessorKey: 'Full_Name', header: 'Name' },
    { accessorKey: 'Email', header: 'Email' },
    { accessorKey: 'Subject', header: 'Subject' },
    { accessorKey: 'Message', header: 'Message', cell: ({ getValue }) => (
      <span className="line-clamp-2 max-w-xs text-xs">{getValue()}</span>
    ) },
    { accessorKey: 'Status', header: 'Status', cell: ({ getValue }) => <StatusBadge status={getValue()} /> },
    { accessorKey: 'Created_At', header: 'Date', cell: ({ getValue }) => formatDate(getValue()) },
    {
      id: 'actions',
      header: 'Update',
      cell: ({ row }) => (
        <select
          className="rounded border px-2 py-1 text-xs"
          value={row.original.Status}
          onChange={(e) => updateMessage.mutate({ id: row.original.MessageID, status: e.target.value })}
        >
          {['New', 'Read', 'Replied', 'Archived'].map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      ),
    },
  ], [updateMessage])

  return (
    <div className="space-y-4">
      <PageHeader title="Customer Inquiries" description="Manage public contact messages and equipment quote requests." />
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="inquiries">Equipment Inquiries</TabsTrigger>
          <TabsTrigger value="messages">Contact Messages</TabsTrigger>
        </TabsList>
        <TabsContent value="inquiries">
          <DataTable columns={inquiryColumns} data={inquiries?.items || []} loading={loadingInq} searchPlaceholder="Search inquiries..." />
        </TabsContent>
        <TabsContent value="messages">
          <DataTable columns={messageColumns} data={messages?.items || []} loading={loadingMsg} searchPlaceholder="Search messages..." />
        </TabsContent>
      </Tabs>
    </div>
  )
}
