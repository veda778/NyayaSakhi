import type { Metadata } from 'next'
import { ProtectedRoute } from '@/components/auth/require-auth'
import { ProfileSettings } from '@/components/profile/profile-settings'

export const metadata: Metadata = { title: 'Profile & account' }

export default function ProfilePage() {
  return (
    <ProtectedRoute>
      <ProfileSettings />
    </ProtectedRoute>
  )
}
