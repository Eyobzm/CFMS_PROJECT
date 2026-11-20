import { LogOut } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { setAuthToken } from '@/api/client'
import { Button } from '@/components/ui/button'
import ThemeToggle from '@/components/shared/ThemeToggle'
import NotificationBell from '@/components/shared/NotificationBell'
import { staffPhotoUrl } from '@/lib/geo'

export default function TopBar({ title }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [imgError, setImgError] = useState(false)
  const photoUrl = staffPhotoUrl(user?.profile_photo_path)

  const handleLogout = () => {
    setAuthToken(null)
    logout()
    navigate('/')
  }

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-4 shadow-sm dark:border-slate-700 dark:bg-slate-900 md:px-6">
      <h2 className="ml-12 truncate text-lg font-semibold text-slate-900 dark:text-slate-100 md:ml-0">
        {title}
      </h2>
      <div className="flex shrink-0 items-center gap-2">
        <ThemeToggle />
        <NotificationBell />
        <div className="hidden items-center gap-2 sm:flex">
          {photoUrl && !imgError ? (
            <img
              src={photoUrl}
              alt={user?.name}
              className="h-8 w-8 rounded-full object-cover ring-1 ring-slate-200 dark:ring-slate-600"
              onError={() => setImgError(true)}
            />
          ) : (
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-xs font-bold text-white">
              {user?.name?.charAt(0) || 'U'}
            </div>
          )}
          <span className="text-sm text-slate-700 dark:text-slate-300">{user?.name}</span>
        </div>
        <Button variant="ghost" size="sm" onClick={handleLogout}>
          <LogOut className="mr-1 h-4 w-4" />
          Logout
        </Button>
      </div>
    </header>
  )
}
