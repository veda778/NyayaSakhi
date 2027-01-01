'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { LogOut } from 'lucide-react'
import { toast } from 'sonner'
import { Button, buttonVariants } from '@/components/ui/button'
import { useSession } from '@/hooks/use-session'
import { getErrorMessage } from '@/lib/api/client'
import { useI18n } from '@/lib/i18n/i18n-provider'
import { authService } from '@/lib/services/auth'

export function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('')
}

export function useLogout() {
  const { refresh } = useSession()
  const router = useRouter()
  const [pending, setPending] = useState(false)

  async function logout() {
    setPending(true)
    try {
      await authService.logout()
      await refresh(null, { revalidate: false })
      router.push('/')
      toast.success('You have been signed out.')
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setPending(false)
    }
  }
  return { logout, pending }
}

export function UserMenu({ compact = false }: { compact?: boolean }) {
  const { user, isLoading } = useSession()
  const { t } = useI18n()
  const { logout, pending } = useLogout()

  if (isLoading) return <div className="h-9 w-24 animate-pulse rounded-lg bg-muted" aria-hidden="true" />

  if (!user) {
    return (
      <div className="flex items-center gap-2">
        <Link href="/login" className={buttonVariants({ variant: 'ghost', size: 'lg', className: 'px-3' })}>
          {t('auth.signIn')}
        </Link>
        {!compact && (
          <Link href="/register" className={buttonVariants({ size: 'lg', className: 'px-4' })}>
            {t('auth.signUp')}
          </Link>
        )}
      </div>
    )
  }

  return (
    <div className="flex items-center gap-2">
      <Link
        href="/profile"
        className="flex items-center gap-2 rounded-lg px-1.5 py-1 hover:bg-muted"
        aria-label={`${t('nav.profile')}: ${user.full_name}`}
      >
        <span className="flex size-8 items-center justify-center rounded-full bg-accent text-xs font-semibold text-accent-foreground">
          {initials(user.full_name)}
        </span>
        {!compact && <span className="max-w-32 truncate text-sm font-medium">{user.full_name}</span>}
      </Link>
      <Button variant="ghost" size="icon-lg" onClick={logout} disabled={pending} aria-label={t('auth.signOut')}>
        <LogOut />
      </Button>
    </div>
  )
}
