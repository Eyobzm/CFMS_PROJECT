import { useParams } from 'react-router-dom'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import StatusBadge from '@/components/shared/StatusBadge'
import DataTable from '@/components/shared/DataTable'
import {
  useEquipmentById,
  useEquipmentMaintenance,
  useEquipmentFuel,
  useEquipmentExpenses,
  useEquipmentInsurance,
} from '@/hooks/useEquipment'
import { useAttachments } from '@/hooks/useAttachments'
import { formatCurrency, formatDate } from '@/lib/utils'

export default function EquipmentDetail() {
  const { id } = useParams()
  const { data: eq, isLoading } = useEquipmentById(id)
  const { data: maintenance } = useEquipmentMaintenance(id)
  const { data: fuel } = useEquipmentFuel(id)
  const { data: expenses } = useEquipmentExpenses(id)
  const { data: insurance } = useEquipmentInsurance(id)
  const { data: attachments } = useAttachments({ page_size: 100 })

  const equipmentAttachments = attachments?.items?.filter((a) => a.Current_EquipmentID === Number(id)) || []

  if (isLoading) return <Skeleton className="h-96" />
  if (!eq) return <p>Equipment not found</p>

  const simpleCols = (fields) => fields.map((f) => ({
    accessorKey: f.key,
    header: f.header,
    cell: f.cell ? ({ row }) => f.cell(row.original) : undefined,
  }))

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold">{eq.Equipment_Code}</h1>
          <p className="text-muted-foreground">{eq.Make} {eq.Model} · {eq.Category}</p>
        </div>
        <StatusBadge status={eq.Status} />
      </div>

      <Tabs defaultValue="overview">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="maintenance">Maintenance</TabsTrigger>
          <TabsTrigger value="fuel">Fuel</TabsTrigger>
          <TabsTrigger value="expenses">Expenses</TabsTrigger>
          <TabsTrigger value="insurance">Insurance</TabsTrigger>
          <TabsTrigger value="attachments">Attachments</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <Card className="shadow-sm">
            <CardContent className="grid gap-4 p-6 sm:grid-cols-2 lg:grid-cols-3">
              <div><p className="text-sm text-muted-foreground">Site</p><p className="font-medium">{eq.current_site?.Site_Name || '-'}</p></div>
              <div><p className="text-sm text-muted-foreground">Engine Hours</p><p className="font-medium">{eq.Engine_Hours}</p></div>
              <div><p className="text-sm text-muted-foreground">Odometer</p><p className="font-medium">{eq.Odometer_Reading}</p></div>
              <div><p className="text-sm text-muted-foreground">Fuel Type</p><p className="font-medium">{eq.Fuel_Type || '-'}</p></div>
              <div><p className="text-sm text-muted-foreground">Ownership</p><p className="font-medium">{eq.Ownership_Type}</p></div>
              <div><p className="text-sm text-muted-foreground">Last Maintenance</p><p className="font-medium">{formatDate(eq.Last_Maintenance_Date)}</p></div>
              <div><p className="text-sm text-muted-foreground">Next Due</p><p className="font-medium">{formatDate(eq.Next_Maintenance_Due_Date)}</p></div>
              <div><p className="text-sm text-muted-foreground">Insurance Expiry</p><p className="font-medium">{formatDate(eq.Insurance_Expiry_Date)}</p></div>
              <div><p className="text-sm text-muted-foreground">Purchase Price</p><p className="font-medium">{formatCurrency(eq.Purchase_Price)}</p></div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="maintenance">
          <DataTable
            columns={simpleCols([
              { key: 'Schedule_Number', header: 'Number' },
              { key: 'Maintenance_Type', header: 'Type' },
              { key: 'Scheduled_Date', header: 'Date', cell: (r) => formatDate(r.Scheduled_Date) },
              { key: 'Priority', header: 'Priority', cell: (r) => <StatusBadge status={r.Priority} /> },
              { key: 'Status', header: 'Status', cell: (r) => <StatusBadge status={r.Status} /> },
            ])}
            data={maintenance || []}
          />
        </TabsContent>

        <TabsContent value="fuel">
          <DataTable
            columns={simpleCols([
              { key: 'Fuel_Purchase_Number', header: 'Number' },
              { key: 'Purchase_Date', header: 'Date', cell: (r) => formatDate(r.Purchase_Date) },
              { key: 'Quantity_Litres', header: 'Litres' },
              { key: 'Total_Cost', header: 'Cost', cell: (r) => formatCurrency(r.Total_Cost) },
            ])}
            data={fuel || []}
          />
        </TabsContent>

        <TabsContent value="expenses">
          <DataTable
            columns={simpleCols([
              { key: 'Expense_Number', header: 'Number' },
              { key: 'Expense_Date', header: 'Date', cell: (r) => formatDate(r.Expense_Date) },
              { key: 'Expense_Category', header: 'Category' },
              { key: 'Total_Cost', header: 'Cost', cell: (r) => formatCurrency(r.Total_Cost) },
              { key: 'Status', header: 'Status', cell: (r) => <StatusBadge status={r.Status} /> },
            ])}
            data={expenses || []}
          />
        </TabsContent>

        <TabsContent value="insurance">
          <DataTable
            columns={simpleCols([
              { key: 'Policy_Number', header: 'Policy' },
              { key: 'Provider', header: 'Provider' },
              { key: 'Insurance_Type', header: 'Type' },
              { key: 'Expiry_Date', header: 'Expiry', cell: (r) => formatDate(r.Expiry_Date) },
              { key: 'Status', header: 'Status', cell: (r) => <StatusBadge status={r.Status} /> },
            ])}
            data={insurance || []}
          />
        </TabsContent>

        <TabsContent value="attachments">
          <DataTable
            columns={simpleCols([
              { key: 'Attachment_Code', header: 'Code' },
              { key: 'Attachment_Name', header: 'Name' },
              { key: 'Attachment_Type', header: 'Type' },
              { key: 'Status', header: 'Status', cell: (r) => <StatusBadge status={r.Status} /> },
            ])}
            data={equipmentAttachments}
          />
        </TabsContent>
      </Tabs>
    </div>
  )
}
