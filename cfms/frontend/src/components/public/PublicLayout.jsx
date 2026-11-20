import { useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { Menu, X, Phone, Mail, MapPin } from 'lucide-react'
import Logo from '@/components/brand/Logo'
import ThemeToggle from '@/components/shared/ThemeToggle'
import { Button } from '@/components/ui/button'
import { COMPANY } from '@/lib/constants'
import { cn } from '@/lib/utils'

const NAV = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  { label: 'Services', to: '/services' },
  { label: 'Machinery', to: '/machinery' },
  { label: 'Contact', to: '/contact' },
  { label: 'Inquiry', to: '/inquiry' },
]

export default function PublicLayout() {
  const [open, setOpen] = useState(false)

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="sticky top-0 z-50 border-b border-border bg-card/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 md:px-6">
          <Link to="/" className="transition-opacity hover:opacity-90">
            <Logo size="md" />
          </Link>
          <nav className="hidden items-center gap-1 lg:flex">
            {NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  cn(
                    'rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-primary/10 text-primary'
                      : 'text-muted-foreground hover:bg-muted hover:text-primary'
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
          <div className="hidden items-center gap-2 lg:flex">
            <ThemeToggle />
            <Button variant="outline" asChild>
              <Link to="/staff-login">Staff Login</Link>
            </Button>
            <Button asChild className="bg-accent hover:bg-accent/90">
              <Link to="/inquiry">Get a Quote</Link>
            </Button>
          </div>
          <div className="flex items-center gap-1 lg:hidden">
            <ThemeToggle />
            <button
              type="button"
              className="rounded-lg p-2 text-foreground"
              onClick={() => setOpen(!open)}
              aria-label="Toggle menu"
            >
              {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
        {open && (
          <div className="border-t border-border bg-card px-4 py-4 lg:hidden">
            <nav className="flex flex-col gap-1">
              {NAV.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  onClick={() => setOpen(false)}
                  className={({ isActive }) =>
                    cn(
                      'rounded-lg px-3 py-2.5 text-sm font-medium',
                      isActive ? 'bg-primary/10 text-primary' : 'text-foreground'
                    )
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <Link
                to="/staff-login"
                onClick={() => setOpen(false)}
                className="mt-2 rounded-lg border border-border px-3 py-2.5 text-center text-sm font-medium"
              >
                Staff Login
              </Link>
            </nav>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-slate-800 bg-slate-900 text-slate-300">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 md:grid-cols-4 md:px-6">
          <div className="md:col-span-2">
            <Logo size="sm" variant="inverted" />
            <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-400">
              {COMPANY.tagline} Delivering reliable, safe, and efficient infrastructure development across Ethiopia.
            </p>
          </div>
          <div>
            <h4 className="mb-3 font-semibold text-white">Quick Links</h4>
            <ul className="space-y-2 text-sm">
              {NAV.map((item) => (
                <li key={item.to}>
                  <Link to={item.to} className="transition-colors hover:text-amber-400">{item.label}</Link>
                </li>
              ))}
              <li><Link to="/staff-login" className="transition-colors hover:text-amber-400">Staff Portal</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="mb-3 font-semibold text-white">Contact</h4>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-2"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />{COMPANY.address}</li>
              <li className="flex items-center gap-2"><Phone className="h-4 w-4 shrink-0 text-amber-400" />{COMPANY.phone}</li>
              <li className="flex items-center gap-2"><Mail className="h-4 w-4 shrink-0 text-amber-400" />{COMPANY.email}</li>
            </ul>
          </div>
        </div>
        <div className="border-t border-slate-800 py-4 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} {COMPANY.name}. All rights reserved.
        </div>
      </footer>
    </div>
  )
}
