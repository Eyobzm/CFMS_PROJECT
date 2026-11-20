import { useParams } from 'react-router-dom'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Card, CardContent } from '@/components/ui/card'
import StatusBadge from '@/components/shared/StatusBadge'
import DataTable from '@/components/shared/DataTable'
import { useSiteById } from '@/hooks/useSites'
import { useEquipment } from '@/hooks/useEquipment'
import { useClientPayments, useSiteBudgets } from '@/hooks/useFinance'
import { useActivityLogs } from '@/hooks/useActivityLog'
import { useTodayAttendance } from '@/hooks/useAttendance'
import { formatCurrency, formatDate, formatDateTime } from '@/lib/utils'
import { Skeleton } from '@/components/ui/skeleton'
import { MapPin, CheckCircle, XCircle } from 'lucide-react'

export default function SiteDetail() {
  const { id } = useParams()
  const { data: site, isLoading } = useSiteById(id)
  const { data: equipment } = useEquipment({ site_id: id, page_size: 100 })
  const { data: budgets } = useSiteBudgets({ site_id: id, page_size: 100 })
  const { data: payments } = useClientPayments({ site_id: id, page_size: 100 })
  const { data: activities } = useActivityLogs({ site_id: id, page_size: 20 })
  const { data: attendance } = useTodayAttendance(id)

  if (isLoading) return <Skeleton className="h-96" />
  if (!site) return <p>Site not found</p>

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold">{site.Site_Name}</h1>
          <p className="text-muted-foreground">{site.Site_Code} · {site.Client_Name}</p>
        </div>
        <StatusBadge status={site.Site_Status} />
      </div>

      <Tabs defaultValue="info">
        <TabsList>
          <TabsTrigger value="info">Info</TabsTrigger>
          <TabsTrigger value="equipment">Equipment</TabsTrigger>
          <TabsTrigger value="budget">Budget</TabsTrigger>
          <TabsTrigger value="payments">Payments</TabsTrigger>
          <TabsTrigger value="activity">Activity</TabsTrigger>
          <TabsTrigger value="attendance">Attendance</TabsTrigger>
        </TabsList>

        <TabsContent value="info">
          <Card className="shadow-sm">
            <CardContent className="grid gap-4 p-6 sm:grid-cols-2">
              <div><p className="text-sm text-muted-foreground">Location</p><p>{site.Location}</p></div>
              <div><p className="text-sm text-muted-foreground">Contract Value</p><p>{formatCurrency(site.Contract_Value)}</p></div>
              <div><p className="text-sm text-muted-foreground">GPS</p><p className="flex items-center gap-1"><MapPin className="h-4 w-4" />{site.Latitude}, {site.Longitude} (±{site.Site_Radius_Meters}m)</p></div>
              <div><p className="text-sm text-muted-foreground">Period</p><p>{formatDate(site.Start_Date)} – {formatDate(site.End_Date)}</p></div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="equipment">
          <DataTable
            columns={[
              { accessorKey: 'Equipment_Code', header: 'Code' },
              { accessorKey: 'Category', header: 'Category' },
              { accessorKey: 'Status', header: 'Status', cell: ({ getValue }) => <StatusBadge status={getValue()} /> },
            ]}
            data={equipment?.items || []}
          />
        </TabsContent>

        <TabsContent value="budget">
          <div className="space-y-4">
            {(budgets?.items || []).map((b) => (
              <Card key={b.BudgetID} className="shadow-sm">
                <CardContent className="p-4">
                  <div className="mb-2 flex justify-between">
                    <span className="font-medium">{b.Budget_Category.replace(/_/g, ' ')}</span>
                    <span className="text-sm text-muted-foreground">FY {b.Fiscal_Year}</span>
                  </div>
                  <div className="mb-2 h-2 overflow-hidden rounded-full bg-muted">
                    <div className="h-full bg-primary" style={{ width: `${Math.min(100, (Number(b.Spent_To_Date) / Number(b.Allocated_Amount)) * 100)}%` }} />
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Allocated: {formatCurrency(b.Allocated_Amount)}</span>
                    <span>Spent: {formatCurrency(b.Spent_To_Date)}</span>
                    <span>Remaining: {formatCurrency(b.Remaining_Balance)}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="payments">
          <DataTable
            columns={[
              { accessorKey: 'Payment_Number', header: 'Number' },
              { accessorKey: 'Payment_Date', header: 'Date', cell: ({ getValue }) => formatDate(getValue()) },
              { accessorKey: 'Amount', header: 'Amount', cell: ({ getValue }) => formatCurrency(getValue()) },
              { accessorKey: 'Status', header: 'Status', cell: ({ getValue }) => <StatusBadge status={getValue()} /> },
            ]}
            data={payments?.items || []}
          />
        </TabsContent>

        <TabsContent value="activity">
          <DataTable
            columns={[
              { accessorKey: 'Transaction_Number', header: 'Txn' },
              { id: 'equip', header: 'Equipment', accessorFn: (r) => r.equipment?.Equipment_Code },
              { accessorKey: 'Activity_Date', header: 'Date', cell: ({ getValue }) => formatDate(getValue()) },
              { accessorKey: 'Is_Verified', header: 'Verified', cell: ({ getValue }) => <StatusBadge status={getValue() ? 'Confirmed' : 'Pending'} /> },
            ]}
            data={activities?.items || []}
          />
        </TabsContent>

        <TabsContent value="attendance">
          <div className="space-y-3">
            {(attendance || []).map((a) => (
              <Card key={a.log_id} className="shadow-sm">
                <CardContent className="flex items-center justify-between p-4">
                  <div>
                    <p className="font-medium">{a.staff_name}</p>
                    <p className="text-sm text-muted-foreground">{a.employee_number} · {a.role.replace(/_/g, ' ')}</p>
                    <p className="text-xs text-muted-foreground">In: {formatDateTime(a.clock_in_time)} · Out: {formatDateTime(a.clock_out_time)}</p>
                  </div>
                  {a.location_valid ? <CheckCircle className="h-5 w-5 text-green-500" /> : <XCircle className="h-5 w-5 text-red-500" />}
                </CardContent>
              </Card>
            ))}
            {(!attendance || attendance.length === 0) && <p className="text-muted-foreground">No one clocked in today</p>}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
