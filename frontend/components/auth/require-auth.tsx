'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { LockKeyhole } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button'
import { EmptyState, ErrorState, LoadingState } from '@/components/shared/states'
import { useSession } from '@/hooks/use-session'

/** Full-page guard: redirects unauthenticated visitors to /login?next=<current path>. */
export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading, error, refresh } = useSession()
  const router = useRouter()
  const pathname = usePathname()

  useEffect(() => {
    if (!isLoading && !error && !isAuthenticated) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`)
    }
  }, [isLoading, error, isAuthenticated, pathname, router])

  if (isLoading) return <LoadingState label="Checking your session…" className="py-24" />
  if (error) return <ErrorState message={error.message} onRetry={() => refresh()} className="my-12" />
  if (!isAuthenticated) return <LoadingState label="Redirecting to sign in…" className="py-24" />
  return <>{children}</>
}

/** Inline gate for a section of an otherwise public page. */
export function SignInGate({
  title,
  description,
  children,
}: {
  title: string
  description: string
  children: React.ReactNode
}) {
  const { isAuthenticated, isLoading } = useSession()
  const pathname = usePathname()

  if (isLoading) return <LoadingState />
  if (!isAuthenticated) {
    return (
      <EmptyState
        icon={LockKeyhole}
        title={title}
        description={description}
        action={
          <div className="flex flex-wrap justify-center gap-2">
            <Link href={`/login?next=${encodeURIComponent(pathname)}`} className={buttonVariants({ size: 'lg', className: 'px-4' })}>
              Sign in
            </Link>
            <Link href="/register" className={buttonVariants({ size: 'lg', variant: 'outline', className: 'px-4' })}>
              Create account
            </Link>
          </div>
        }
      />
    )
  }
  return <>{children}</>
}
