'use client'

import { useState } from 'react'
import { ServerCrash } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { FormAlert } from '@/components/shared/form-field'
import { getErrorMessage } from '@/lib/api/client'
import { config } from '@/lib/config'
import { authService } from '@/lib/services/auth'

export function AuthHeading({ title, description }: { title: string; description: string }) {
  return (
    <div className="flex flex-col gap-2">
      <h1 className="font-serif text-3xl font-semibold tracking-tight text-balance">{title}</h1>
      <p className="leading-relaxed text-muted-foreground">{description}</p>
    </div>
  )
}

/** Explains why sign-in cannot work yet, instead of faking success. */
export function BackendNotice() {
  if (config.isBackendConfigured) return null
  return (
    <div role="status" className="flex gap-3 rounded-xl border border-dashed border-primary/40 bg-secondary p-4">
      <ServerCrash className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
      <p className="text-sm leading-relaxed text-secondary-foreground">
        <strong className="font-semibold">Authentication server not connected.</strong> Set{' '}
        <code className="rounded bg-background px-1 py-0.5 text-xs">NEXT_PUBLIC_API_BASE_URL</code> to your FastAPI
        backend to enable sign in.
      </p>
    </div>
  )
}

function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z" />
      <path fill="#FBBC05" d="M5.84 14.1A6.6 6.6 0 0 1 5.5 12c0-.73.13-1.44.34-2.1V7.06H2.18A11 11 0 0 0 1 12c0 1.77.43 3.45 1.18 4.94l3.66-2.84z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1A11 11 0 0 0 2.18 7.06l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38z" />
    </svg>
  )
}

export function GoogleButton({ next, label = 'Continue with Google' }: { next: string; label?: string }) {
  const [error, setError] = useState<string>()
  const [pending, setPending] = useState(false)

  function start() {
    setError(undefined)
    try {
      setPending(true)
      window.location.assign(authService.getGoogleLoginUrl(next))
    } catch (e) {
      setPending(false)
      setError(getErrorMessage(e))
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <Button type="button" variant="outline" className="h-11 w-full gap-3 text-base" onClick={start} disabled={pending}>
        <GoogleMark />
        {pending ? 'Redirecting to Google…' : label}
      </Button>
      {error && <FormAlert>{error}</FormAlert>}
    </div>
  )
}

export function Divider({ label = 'or' }: { label?: string }) {
  return (
    <div className="flex items-center gap-3 text-xs tracking-wide text-muted-foreground uppercase">
      <span className="h-px flex-1 bg-border" />
      {label}
      <span className="h-px flex-1 bg-border" />
    </div>
  )
}
