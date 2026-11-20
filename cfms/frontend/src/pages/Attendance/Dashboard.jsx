import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Card, CardContent } from '@/components/ui/card'
import { Select } from '@/components/ui/select'
import StatusBadge from '@/components/shared/StatusBadge'
import { useSites } from '@/hooks/useSites'
import { useTodayAttendance } from '@/hooks/useAttendance'
import { formatDateTime } from '@/lib/utils'
import { CheckCircle, XCircle } from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'

export default function AttendanceDashboard() {
  const { data: sites } = useSites({ page_size: 100, status: 'Active' })
  const [siteId, setSiteId] = useState('1')
  const { data: attendance, isLoading } = useTodayAttendance(siteId)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Attendance Dashboard</h1>
          <p className="text-muted-foreground">Staff clocked in today</p>
          <Link to="/attendance/clock-in" className="text-sm text-accent hover:underline">Go to Clock In →</Link>
        </div>
        <Select value={siteId} onChange={(e) => setSiteId(e.target.value)} className="w-64">
          {sites?.items?.map((s) => (
            <option key={s.SiteID} value={s.SiteID}>{s.Site_Name}</option>
          ))}
        </Select>
      </div>

      {isLoading ? (
        <div className="space-y-3">{[...Array(3)].map((_, i) => <Skeleton key={i} className="h-20" />)}</div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {(attendance || []).map((a) => (
            <Card key={a.log_id} className="shadow-sm">
              <CardContent className="flex items-center justify-between p-4">
                <div>
                  <p className="font-semibold">{a.staff_name}</p>
                  <p className="text-sm text-muted-foreground">{a.employee_number} · <StatusBadge status={a.role} /></p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    In: {formatDateTime(a.clock_in_time)} · Out: {formatDateTime(a.clock_out_time)}
                  </p>
                </div>
                {a.location_valid ? (
                  <div className="text-center text-green-600">
                    <CheckCircle className="h-8 w-8" />
                    <p className="text-xs">Valid</p>
                  </div>
                ) : (
                  <div className="text-center text-red-600">
                    <XCircle className="h-8 w-8" />
                    <p className="text-xs">Invalid</p>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
          {(!attendance || attendance.length === 0) && (
            <p className="col-span-2 text-center text-muted-foreground">No staff clocked in at this site today</p>
          )}
        </div>
      )}
    </div>
  )
}
