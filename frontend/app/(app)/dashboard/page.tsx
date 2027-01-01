import type { Metadata } from 'next'
import { ProtectedRoute } from '@/components/auth/require-auth'
import { DashboardView } from '@/components/dashboard/dashboard-view'

export const metadata: Metadata = { title: 'Dashboard' }

export default function DashboardPage() {
  return (
    <ProtectedRoute>
      <DashboardView />
    </ProtectedRoute>
  )
}
