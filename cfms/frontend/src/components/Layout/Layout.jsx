import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'
import TopBar from './TopBar'

export default function Layout({ title }) {
  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-slate-950">
      <Sidebar />
      <div className="flex min-h-screen flex-col md:ml-60">
        <TopBar title={title} />
        <main className="flex-1 overflow-y-auto bg-[#F8FAFC] p-4 dark:bg-slate-950 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
