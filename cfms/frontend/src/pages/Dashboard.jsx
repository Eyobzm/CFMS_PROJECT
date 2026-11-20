import { Truck, MapPin, Wrench, Package, AlertTriangle, Award, Wallet } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import StatusBadge from '@/components/shared/StatusBadge'
import { useDashboardCharts, useDashboardSummary } from '@/hooks/useDashboard'
import { formatCurrency, formatDate } from '@/lib/utils'

const PIE_COLORS = ['#1F4E79', '#2E75B6', '#F59E0B', '#EF4444', '#6B7280', '#10B981']

function KpiCard({ title, value, icon: Icon, color }) {
  return (
    <Card className="shadow-sm">
      <CardContent className="flex items-center gap-4 p-6">
        <div className={`rounded-lg p-3 ${color}`}>
          <Icon className="h-6 w-6 text-white" />
        </div>
        <div>
          <p className="text-sm text-muted-foreground">{title}</p>
          <p className="text-2xl font-bold">{value ?? '-'}</p>
        </div>
      </CardContent>
    </Card>
  )
}

export default function Dashboard() {
  const { data: summary, isLoading: loadingSummary } = useDashboardSummary()
  const { data: charts, isLoading: loadingCharts } = useDashboardCharts()

  const pieData = summary
    ? Object.entries(summary.equipment_by_status || {}).map(([name, value]) => ({ name: name.replace(/_/g, ' '), value }))
    : []

  if (loadingSummary) {
    return (
      <div className="grid gap-4 md:grid-cols-3">
        {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-28" />)}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <KpiCard title="Total Equipment" value={summary?.total_equipment} icon={Truck} color="bg-primary" />
        <KpiCard title="Active Sites" value={summary?.active_sites} icon={MapPin} color="bg-accent" />
        <KpiCard title="In Use" value={summary?.equipment_by_status?.In_Use} icon={Truck} color="bg-blue-500" />
        <KpiCard title="Under Maintenance" value={summary?.equipment_by_status?.Under_Maintenance} icon={Wrench} color="bg-yellow-500" />
        <KpiCard title="Pending Maintenance" value={summary?.pending_maintenance} icon={Wrench} color="bg-orange-500" />
        <KpiCard title="Low Stock Parts" value={summary?.low_stock_parts} icon={Package} color="bg-red-500" />
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="border-red-200 bg-red-50 shadow-sm">
          <CardContent className="flex items-center gap-4 p-6">
            <AlertTriangle className="h-8 w-8 text-red-600" />
            <div>
              <p className="font-medium text-red-800">Overdue Maintenance</p>
              <p className="text-3xl font-bold text-red-600">{summary?.overdue_maintenance}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-orange-200 bg-orange-50 shadow-sm">
          <CardContent className="flex items-center gap-4 p-6">
            <Award className="h-8 w-8 text-orange-600" />
            <div>
              <p className="font-medium text-orange-800">Certs Expiring (30d)</p>
              <p className="text-3xl font-bold text-orange-600">{summary?.certifications_expiring_30d}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-orange-200 bg-orange-50 shadow-sm">
          <CardContent className="flex items-center gap-4 p-6">
            <Wallet className="h-8 w-8 text-orange-600" />
            <div>
              <p className="font-medium text-orange-800">Pending Fund Requests</p>
              <p className="text-3xl font-bold text-orange-600">{summary?.pending_fund_requests}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="shadow-sm">
          <CardHeader><CardTitle className="text-base">Monthly Fuel Cost (6 months)</CardTitle></CardHeader>
          <CardContent className="h-72">
            {loadingCharts ? <Skeleton className="h-full" /> : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={charts?.fuel_monthly || []}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" fontSize={12} />
                  <YAxis fontSize={12} />
                  <Tooltip formatter={(v) => formatCurrency(v)} />
                  <Bar dataKey="total" fill="#1F4E79" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
        <Card className="shadow-sm">
          <CardHeader><CardTitle className="text-base">Equipment Status Distribution</CardTitle></CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label>
                  {pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                </Pie>
                <Legend />
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="shadow-sm">
          <CardHeader><CardTitle className="text-base">Recent Activity Logs</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-3">
              {(charts?.recent_activity_logs || []).map((log) => (
                <div key={log.LogID} className="flex items-center justify-between rounded-lg border p-3">
                  <div>
                    <p className="font-medium">{log.Transaction_Number}</p>
                    <p className="text-sm text-muted-foreground">
                      {log.equipment?.Equipment_Code} · {formatDate(log.Activity_Date)}
                    </p>
                  </div>
                  <StatusBadge status={log.Is_Verified ? 'Confirmed' : 'Pending'} />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
        <Card className="shadow-sm">
          <CardHeader><CardTitle className="text-base">Upcoming Maintenance (7 days)</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-3">
              {(charts?.upcoming_maintenance || []).map((m) => (
                <div key={m.ScheduleID} className="flex items-center justify-between rounded-lg border p-3">
                  <div>
                    <p className="font-medium">{m.Schedule_Number}</p>
                    <p className="text-sm text-muted-foreground">
                      {m.equipment?.Equipment_Code} · {formatDate(m.Scheduled_Date)}
                    </p>
                  </div>
                  <StatusBadge status={m.Priority} />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
