import { Outlet } from 'react-router-dom'
import { Navbar } from '@/components/organisms/Navbar'

export function DashboardLayout() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="p-4 lg:p-6 max-w-7xl mx-auto">
        <Outlet />
      </main>
    </div>
  )
}
