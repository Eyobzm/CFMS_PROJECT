import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Bell, DollarSign, Package, Users, Wrench } from 'lucide-react'
import { useDashboardSummary } from '@/hooks/useDashboard'
import { cn } from '@/lib/utils'

function buildAlerts(summary) {
  if (!summary) return []
  const items = []
  if (summary.overdue_maintenance > 0) {
    items.push({
      id: 'overdue-maintenance',
      title: 'Overdue maintenance',
      message: `${summary.overdue_maintenance} scheduled task(s) are overdue`,
      count: summary.overdue_maintenance,
      path: '/maintenance',
      icon: Wrench,
      tone: 'danger',
    })
  }
  if (summary.certifications_expiring_30d > 0) {
    items.push({
      id: 'expiring-certs',
      title: 'Certifications expiring',
      message: `${summary.certifications_expiring_30d} certification(s) expire within 30 days`,
      count: summary.certifications_expiring_30d,
      path: '/staff',
      icon: Users,
      tone: 'warning',
    })
  }
  if (summary.pending_fund_requests > 0) {
    items.push({
      id: 'pending-funds',
      title: 'Pending fund requests',
      message: `${summary.pending_fund_requests} operational fund request(s) await approval`,
      count: summary.pending_fund_requests,
      path: '/finance',
      icon: DollarSign,
      tone: 'info',
    })
  }
  if (summary.low_stock_parts > 0) {
    items.push({
      id: 'low-stock',
      title: 'Low stock parts',
      message: `${summary.low_stock_parts} inventory item(s) are below minimum level`,
      count: summary.low_stock_parts,
      path: '/inventory',
      icon: Package,
      tone: 'danger',
    })
  }
  return items
}

const TONE_STYLES = {
  danger: 'bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-300',
  warning: 'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300',
  info: 'bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300',
}

export default function NotificationBell() {
  const { data: summary, isLoading } = useDashboardSummary()
  const [open, setOpen] = useState(false)
  const panelRef = useRef(null)

  const alerts = useMemo(() => buildAlerts(summary), [summary])
  const alertCount = alerts.reduce((sum, a) => sum + a.count, 0)

  useEffect(() => {
    if (!open) return
    const onClickOutside = (e) => {
      if (panelRef.current && !panelRef.current.contains(e.target)) {
        setOpen(false)
      }
    }
    const onEscape = (e) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onClickOutside)
    document.addEventListener('keydown', onEscape)
    return () => {
      document.removeEventListener('mousedown', onClickOutside)
      document.removeEventListener('keydown', onEscape)
    }
  }, [open])

  return (
    <div className="relative" ref={panelRef}>
      <button
        type="button"
        className="relative rounded-lg p-2 hover:bg-slate-100 dark:hover:bg-slate-800"
        aria-label="Notifications"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <Bell className="h-5 w-5 text-slate-600 dark:text-slate-400" />
        {alertCount > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs font-medium text-white">
            {alertCount > 9 ? '9+' : alertCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-full z-50 mt-2 w-80 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg dark:border-slate-700 dark:bg-slate-900">
          <div className="border-b border-slate-200 px-4 py-3 dark:border-slate-700">
            <p className="font-semibold text-slate-900 dark:text-slate-100">Notifications</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {alertCount > 0 ? `${alertCount} alert(s) need attention` : 'You are all caught up'}
            </p>
          </div>

          <div className="max-h-80 overflow-y-auto">
            {isLoading && (
              <p className="px-4 py-6 text-center text-sm text-slate-500 dark:text-slate-400">Loading alerts…</p>
            )}
            {!isLoading && alerts.length === 0 && (
              <p className="px-4 py-6 text-center text-sm text-slate-500 dark:text-slate-400">No alerts right now</p>
            )}
            {alerts.map((alert) => {
              const Icon = alert.icon
              return (
                <Link
                  key={alert.id}
                  to={alert.path}
                  onClick={() => setOpen(false)}
                  className="flex gap-3 border-b border-slate-100 px-4 py-3 transition-colors last:border-0 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/60"
                >
                  <div className={cn('mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg', TONE_STYLES[alert.tone])}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-slate-900 dark:text-slate-100">{alert.title}</p>
                    <p className="text-xs text-slate-600 dark:text-slate-400">{alert.message}</p>
                  </div>
                  <span className="shrink-0 rounded-full bg-red-500 px-2 py-0.5 text-xs font-medium text-white">
                    {alert.count}
                  </span>
                </Link>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
