import { useParams } from 'react-router-dom'
import { Card, CardContent } from '@/components/ui/card'
import StatusBadge from '@/components/shared/StatusBadge'
import DataTable from '@/components/shared/DataTable'
import { useVendorById } from '@/hooks/useVendors'
import { useVendorPayments } from '@/hooks/useFinance'
import { useInventory } from '@/hooks/useInventory'
import { formatCurrency } from '@/lib/utils'
import { Skeleton } from '@/components/ui/skeleton'

export default function VendorDetail() {
  const { id } = useParams()
  const { data: vendor, isLoading } = useVendorById(id)
  const { data: payments } = useVendorPayments({ vendor_id: id, page_size: 100 })
  const { data: inventory } = useInventory({ page_size: 100 })

  const linkedParts = inventory?.items?.filter((p) => p.Supplier_VendorID === Number(id)) || []

  if (isLoading) return <Skeleton className="h-96" />
  if (!vendor) return <p>Vendor not found</p>

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold">{vendor.Vendor_Name}</h1>
          <p className="text-muted-foreground">{vendor.Contact_Person} · {vendor.Contact_Phone}</p>
        </div>
        <StatusBadge status={vendor.Status} />
      </div>

      <Card className="shadow-sm">
        <CardContent className="grid gap-4 p-6 sm:grid-cols-3">
          <div><p className="text-sm text-muted-foreground">Outstanding Balance</p><p className="text-xl font-bold">{formatCurrency(vendor.Outstanding_Balance)}</p></div>
          <div><p className="text-sm text-muted-foreground">Payment Terms</p><p>{vendor.Payment_Terms || '-'}</p></div>
          <div><p className="text-sm text-muted-foreground">Email</p><p>{vendor.Contact_Email || '-'}</p></div>
        </CardContent>
      </Card>

      <div>
        <h2 className="mb-3 text-lg font-semibold">Payment History</h2>
        <DataTable columns={[
          { accessorKey: 'Payment_Number', header: 'Number' },
          { accessorKey: 'Payment_Date', header: 'Date' },
          { accessorKey: 'Amount', header: 'Amount', cell: ({ getValue }) => formatCurrency(getValue()) },
          { accessorKey: 'Status', header: 'Status', cell: ({ getValue }) => <StatusBadge status={getValue()} /> },
        ]} data={payments?.items || []} />
      </div>

      <div>
        <h2 className="mb-3 text-lg font-semibold">Linked Parts</h2>
        <DataTable columns={[
          { accessorKey: 'Part_Number', header: 'Part #' },
          { accessorKey: 'Part_Name', header: 'Name' },
          { accessorKey: 'Current_Stock', header: 'Stock' },
        ]} data={linkedParts} />
      </div>
    </div>
  )
}
