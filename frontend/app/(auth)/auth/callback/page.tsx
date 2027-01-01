import type { Metadata } from 'next'
import { Suspense } from 'react'
import { OAuthCallback } from '@/components/auth/oauth-callback'

export const metadata: Metadata = { title: 'Signing you in' }

export default function AuthCallbackPage() {
  return (
    <Suspense>
      <OAuthCallback />
    </Suspense>
  )
}
