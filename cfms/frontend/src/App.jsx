import { useEffect } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { AuthProvider, useAuth } from '@/context/AuthContext'
import { ToastProvider } from '@/components/ui/toast'
import { setAuthToken } from '@/api/client'
import PublicLayout from '@/components/public/PublicLayout'
import Layout from '@/components/Layout/Layout'
import Home from '@/pages/public/Home'
import About from '@/pages/public/About'
import Services from '@/pages/public/Services'
import Machinery from '@/pages/public/Machinery'
import Contact from '@/pages/public/Contact'
import Inquiry from '@/pages/public/Inquiry'
import Register from '@/pages/public/Register'
import StaffLogin from '@/pages/public/StaffLogin'
import Dashboard from '@/pages/Dashboard'
import EquipmentList from '@/pages/Equipment/List'
import EquipmentDetail from '@/pages/Equipment/Detail'
import SitesList from '@/pages/Sites/List'
import SiteDetail from '@/pages/Sites/Detail'
import StaffList from '@/pages/Staff/List'
import StaffDetail from '@/pages/Staff/Detail'
import MaintenanceList from '@/pages/Maintenance/List'
import MaintenanceCalendar from '@/pages/Maintenance/Calendar'
import ActivityLogList from '@/pages/ActivityLog/List'
import FuelList from '@/pages/Fuel/List'
import InventoryList from '@/pages/Inventory/List'
import FinancePage from '@/pages/Finance/index'
import VendorsList from '@/pages/Vendors/List'
import VendorDetail from '@/pages/Vendors/Detail'
import ClockIn from '@/pages/Attendance/ClockIn'
import AttendanceDashboard from '@/pages/Attendance/Dashboard'
import InquiriesAdmin from '@/pages/Inquiries/index'
import { canAccess } from '@/lib/roles'

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: false } },
})

const DASHBOARD_TITLES = {
  '/dashboard': 'Dashboard',
  '/equipment': 'Equipment',
  '/sites': 'Sites',
  '/staff': 'Staff',
  '/maintenance': 'Maintenance',
  '/maintenance/calendar': 'Maintenance Calendar',
  '/activity-log': 'Activity Log',
  '/fuel': 'Fuel',
  '/inventory': 'Inventory',
  '/finance': 'Finance',
  '/vendors': 'Vendors',
  '/attendance': 'Attendance',
  '/attendance/clock-in': 'Clock In',
  '/inquiries': 'Customer Inquiries',
}

function ProtectedRoute({ children, module }) {
  const { isAuthenticated, user } = useAuth()
  if (!isAuthenticated) return <Navigate to="/staff-login" replace />
  if (module && !canAccess(user?.role, module)) return <Navigate to="/dashboard" replace />
  return children
}

function AppRoutes() {
  const { isAuthenticated, token } = useAuth()
  const location = useLocation()

  useEffect(() => {
    if (token) setAuthToken(token)
  }, [token])

  const dashTitle = DASHBOARD_TITLES[location.pathname] || 'Dashboard'

  return (
    <Routes>
      {/* Public website */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/services" element={<Services />} />
        <Route path="/machinery" element={<Machinery />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/inquiry" element={<Inquiry />} />
        <Route path="/register" element={<Register />} />
      </Route>

      <Route path="/staff-login" element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <StaffLogin />} />
      <Route path="/login" element={<Navigate to="/staff-login" replace />} />

      {/* Authenticated dashboard */}
      <Route element={<Layout title={dashTitle} />}>
        <Route path="/dashboard" element={<ProtectedRoute module="Dashboard"><Dashboard /></ProtectedRoute>} />
        <Route path="/equipment" element={<ProtectedRoute module="Equipment"><EquipmentList /></ProtectedRoute>} />
        <Route path="/equipment/:id" element={<ProtectedRoute module="Equipment"><EquipmentDetail /></ProtectedRoute>} />
        <Route path="/sites" element={<ProtectedRoute module="Sites"><SitesList /></ProtectedRoute>} />
        <Route path="/sites/:id" element={<ProtectedRoute module="Sites"><SiteDetail /></ProtectedRoute>} />
        <Route path="/staff" element={<ProtectedRoute module="Staff"><StaffList /></ProtectedRoute>} />
        <Route path="/staff/:id" element={<ProtectedRoute module="Staff"><StaffDetail /></ProtectedRoute>} />
        <Route path="/maintenance" element={<ProtectedRoute module="Maintenance"><MaintenanceList /></ProtectedRoute>} />
        <Route path="/maintenance/calendar" element={<ProtectedRoute module="Maintenance"><MaintenanceCalendar /></ProtectedRoute>} />
        <Route path="/activity-log" element={<ProtectedRoute module="Activity Log"><ActivityLogList /></ProtectedRoute>} />
        <Route path="/fuel" element={<ProtectedRoute module="Fuel"><FuelList /></ProtectedRoute>} />
        <Route path="/inventory" element={<ProtectedRoute module="Inventory"><InventoryList /></ProtectedRoute>} />
        <Route path="/finance" element={<ProtectedRoute module="Finance"><FinancePage /></ProtectedRoute>} />
        <Route path="/vendors" element={<ProtectedRoute module="Vendors"><VendorsList /></ProtectedRoute>} />
        <Route path="/vendors/:id" element={<ProtectedRoute module="Vendors"><VendorDetail /></ProtectedRoute>} />
        <Route path="/attendance" element={<ProtectedRoute module="Attendance"><AttendanceDashboard /></ProtectedRoute>} />
        <Route path="/attendance/clock-in" element={<ProtectedRoute module="Attendance"><ClockIn /></ProtectedRoute>} />
        <Route path="/inquiries" element={<ProtectedRoute module="Inquiries"><InquiriesAdmin /></ProtectedRoute>} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <ToastProvider>
          <BrowserRouter>
            <AppRoutes />
          </BrowserRouter>
        </ToastProvider>
      </AuthProvider>
    </QueryClientProvider>
  )
}
