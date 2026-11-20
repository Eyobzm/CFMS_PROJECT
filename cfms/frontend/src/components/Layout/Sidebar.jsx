import { Link, NavLink } from 'react-router-dom'
import {
  LayoutDashboard, Truck, MapPin, Users, Wrench, ClipboardList,
  Fuel, Package, DollarSign, Building2, Clock, Menu, X, MessageSquare,
} from 'lucide-react'
import { useState } from 'react'
import { useAuth } from '@/context/AuthContext'
import { canAccess } from '@/lib/roles'
import { cn } from '@/lib/utils'
import { staffPhotoUrl } from '@/lib/geo'
import Logo from '@/components/brand/Logo'

const NAV_ITEMS = [
  { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
  { label: 'Equipment', path: '/equipment', icon: Truck },
  { label: 'Sites', path: '/sites', icon: MapPin },
  { label: 'Staff', path: '/staff', icon: Users },
  { label: 'Maintenance', path: '/maintenance', icon: Wrench },
  { label: 'Activity Log', path: '/activity-log', icon: ClipboardList },
  { label: 'Fuel', path: '/fuel', icon: Fuel },
  { label: 'Inventory', path: '/inventory', icon: Package },
  { label: 'Finance', path: '/finance', icon: DollarSign },
  { label: 'Vendors', path: '/vendors', icon: Building2 },
  { label: 'Attendance', path: '/attendance', icon: Clock },
  { label: 'Inquiries', path: '/inquiries', icon: MessageSquare },
]

function UserAvatar({ user, className = 'h-10 w-10', textClass = 'text-sm' }) {
  const [imgError, setImgError] = useState(false)
  const photoUrl = staffPhotoUrl(user?.profile_photo_path)
  if (photoUrl && !imgError) {
    return (
      <img
        src={photoUrl}
        alt={user?.name}
        className={cn('shrink-0 rounded-full object-cover ring-2 ring-white/20', className)}
        onError={() => setImgError(true)}
      />
    )
  }
  return (
    <div className={cn('flex shrink-0 items-center justify-center rounded-full bg-accent font-bold text-white', className, textClass)}>
      {user?.name?.charAt(0) || 'U'}
    </div>
  )
}

function SidebarContent({ user, visibleItems, onNavigate }) {
  return (
    <>
      <Link to="/dashboard" onClick={onNavigate} className="block border-b border-white/10 px-4 py-5 transition-opacity hover:opacity-90">
        <Logo size="md" variant="inverted" />
      </Link>
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {visibleItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/dashboard'}
            onClick={onNavigate}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-white/80 transition-colors hover:bg-white/10',
                isActive && 'bg-accent text-white'
              )
            }
          >
            <item.icon className="h-5 w-5 shrink-0" />
            {item.label}
          </NavLink>
        ))}
      </nav>
      <div className="shrink-0 border-t border-white/10 p-4">
        <div className="flex items-center gap-3 px-1">
          <UserAvatar user={user} />
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-white">{user?.name}</p>
            <p className="truncate text-xs text-white/60">{user?.role?.replace(/_/g, ' ')}</p>
          </div>
        </div>
      </div>
    </>
  )
}

export default function Sidebar() {
  const { user } = useAuth()
  const [mobileOpen, setMobileOpen] = useState(false)
  const visibleItems = NAV_ITEMS.filter((item) => canAccess(user?.role, item.label))
  const closeMobile = () => setMobileOpen(false)

  return (
    <>
      <button
        type="button"
        className="fixed left-4 top-4 z-50 rounded-lg bg-primary p-2 text-white shadow-lg md:hidden"
        onClick={() => setMobileOpen(!mobileOpen)}
        aria-label="Toggle menu"
      >
        {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>

      {/* Desktop: fixed sidebar — does not scroll with main content */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden h-screen w-60 flex-col overflow-hidden bg-primary md:flex">
        <SidebarContent user={user} visibleItems={visibleItems} onNavigate={() => {}} />
      </aside>

      {/* Mobile overlay */}
      {mobileOpen && (
        <>
          <div
            className="fixed inset-0 z-40 bg-black/50 md:hidden"
            onClick={closeMobile}
            aria-hidden
          />
          <aside className="fixed inset-y-0 left-0 z-50 flex h-screen w-60 flex-col overflow-hidden bg-primary md:hidden">
            <SidebarContent user={user} visibleItems={visibleItems} onNavigate={closeMobile} />
          </aside>
        </>
      )}
    </>
  )
}
