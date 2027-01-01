'use client'

import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useEffect } from 'react'
import { buttonVariants } from '@/components/ui/button'
import { ErrorState, LoadingState } from '@/components/shared/states'
import { useSession } from '@/hooks/use-session'
import { safeNextPath } from '@/lib/validation'

/**
 * Landing route after the backend finishes Google OAuth and sets the session cookie.
 * The backend may append `?error=<message>` if sign-in failed.
 */
export function OAuthCallback() {
  const params = useSearchParams()
  const router = useRouter()
  const { isAuthenticated, isLoading, error } = useSession()
  const next = safeNextPath(params.get('next'))
  const oauthError = params.get('error')

  useEffect(() => {
    if (!oauthError && !isLoading && isAuthenticated) router.replace(next)
  }, [oauthError, isLoading, isAuthenticated, next, router])

  if (oauthError || error || (!isLoading && !isAuthenticated)) {
    return (
      <div className="flex flex-col gap-4">
        <ErrorState
          title="We could not sign you in"
          message={oauthError ?? error?.message ?? 'Your Google sign-in did not complete. Please try again.'}
        />
        <Link href="/login" className={buttonVariants({ className: 'h-11 text-base' })}>
          Back to sign in
        </Link>
      </div>
    )
  }
  return <LoadingState label="Completing sign in…" className="py-24" />
}
