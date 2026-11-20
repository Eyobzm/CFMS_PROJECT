import { Calendar, dateFnsLocalizer } from 'react-big-calendar'
import { format, parse, startOfWeek, getDay } from 'date-fns'
import { enUS } from 'date-fns/locale'
import 'react-big-calendar/lib/css/react-big-calendar.css'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { ArrowLeft } from 'lucide-react'
import { useMaintenance } from '@/hooks/useMaintenance'

const locales = { 'en-US': enUS }
const localizer = dateFnsLocalizer({ format, parse, startOfWeek, getDay, locales })

const PRIORITY_COLORS = {
  Critical: '#EF4444',
  High: '#F97316',
  Medium: '#EAB308',
  Low: '#6B7280',
}

export default function MaintenanceCalendar() {
  const { data } = useMaintenance({ page_size: 200 })

  const events = (data?.items || []).map((m) => ({
    id: m.ScheduleID,
    title: `${m.Schedule_Number} - ${m.equipment?.Equipment_Code || ''}`,
    start: new Date(m.Scheduled_Date),
    end: new Date(m.Scheduled_Date),
    resource: m,
  }))

  const eventStyleGetter = (event) => ({
    style: {
      backgroundColor: PRIORITY_COLORS[event.resource.Priority] || '#1F4E79',
      borderRadius: '4px',
      border: 'none',
      color: 'white',
    },
  })

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <Link to="/maintenance"><Button variant="outline" size="sm"><ArrowLeft className="mr-2 h-4 w-4" />Back to List</Button></Link>
        <h1 className="text-xl font-bold">Maintenance Calendar</h1>
      </div>
      <div className="h-[600px] rounded-lg border bg-white p-4 shadow-sm">
        <Calendar
          localizer={localizer}
          events={events}
          startAccessor="start"
          endAccessor="end"
          eventPropGetter={eventStyleGetter}
          views={['month', 'week', 'day']}
          defaultView="month"
        />
      </div>
    </div>
  )
}
