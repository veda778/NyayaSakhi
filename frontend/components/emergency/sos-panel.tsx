'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { Loader2, MapPin, MessageSquare, Phone, X } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button'
import { useSession } from '@/hooks/use-session'
import type { TrustedContact } from '@/lib/api/types'
import { emergencyService } from '@/lib/services'
import { cn } from '@/lib/utils'

type Phase =
  | { kind: 'idle' }
  | { kind: 'countdown'; seconds: number }
  | { kind: 'sending' }
  | { kind: 'ready'; contacts: TrustedContact[]; message: string; located: boolean }
  | { kind: 'signed-out' }

const COUNTDOWN_SECONDS = 5

function getPosition(): Promise<GeolocationPosition | null> {
  if (!('geolocation' in navigator)) return Promise.resolve(null)
  return new Promise((resolve) =>
    navigator.geolocation.getCurrentPosition(resolve, () => resolve(null), {
      enableHighAccuracy: true,
      timeout: 8000,
      maximumAge: 30000,
    }),
  )
}

export function SosPanel() {
  const { isAuthenticated } = useSession()
  const [phase, setPhase] = useState<Phase>({ kind: 'idle' })
  const timer = useRef<ReturnType<typeof setInterval>>(null)
  const contacts = useRef<Promise<TrustedContact[]>>(Promise.resolve([]))

  useEffect(() => () => {
    if (timer.current) clearInterval(timer.current)
  }, [])

  async function dispatch() {
    setPhase({ kind: 'sending' })
    const position = await getPosition()
    const latitude = position?.coords.latitude ?? null
    const longitude = position?.coords.longitude ?? null
    // Record the alert without making the user wait for the server
    emergencyService
      .sendSos({ latitude, longitude, accuracy_m: position?.coords.accuracy ?? null })
      .catch(() => {})
    const saved = await Promise.race([
      contacts.current,
      new Promise<TrustedContact[]>((resolve) => setTimeout(() => resolve([]), 3000)),
    ])
    const where = position ? ` My location: https://maps.google.com/?q=${latitude},${longitude}` : ''
    setPhase({ kind: 'ready', contacts: saved, message: `I need help. Please call me.${where}`, located: !!position })
  }

  function start() {
    if (!isAuthenticated) return setPhase({ kind: 'signed-out' })
    contacts.current = emergencyService.listContacts().catch(() => [])
    let remaining = COUNTDOWN_SECONDS
    setPhase({ kind: 'countdown', seconds: remaining })
    timer.current = setInterval(() => {
      remaining -= 1
      if (remaining <= 0) {
        if (timer.current) clearInterval(timer.current)
        dispatch()
      } else {
        setPhase({ kind: 'countdown', seconds: remaining })
      }
    }, 1000)
  }

  function cancel() {
    if (timer.current) clearInterval(timer.current)
    setPhase({ kind: 'idle' })
  }

  const active = phase.kind === 'countdown' || phase.kind === 'sending'

  return (
    <section
      aria-labelledby="sos-heading"
      className="flex flex-col items-center gap-6 rounded-3xl border-2 border-destructive/20 bg-destructive/5 px-6 py-10 text-center"
    >
      <div className="flex flex-col gap-2">
        <h2 id="sos-heading" className="font-serif text-2xl font-semibold">
          Need help right now?
        </h2>
        <p className="max-w-md leading-relaxed text-muted-foreground">
          SOS prepares a message with your location for your trusted contacts. You press send. For police, fire or ambulance, call 112 directly.
        </p>
      </div>

      <button
        type="button"
        onClick={active ? cancel : start}
        aria-label={active ? 'Cancel SOS alert' : 'Prepare SOS message for trusted contacts'}
        className={cn(
          'relative flex size-44 flex-col items-center justify-center rounded-full bg-destructive text-destructive-foreground shadow-xl transition-transform focus-visible:ring-4 focus-visible:ring-destructive/40 focus-visible:outline-none active:scale-95',
          !active && 'hover:scale-[1.03]',
        )}
      >
        {!active && <span className="absolute inset-0 animate-ping rounded-full bg-destructive/30" aria-hidden="true" />}
        {phase.kind === 'countdown' ? (
          <>
            <span className="text-5xl font-bold tabular-nums">{phase.seconds}</span>
            <span className="text-sm font-medium">Tap to cancel</span>
          </>
        ) : phase.kind === 'sending' ? (
          <>
            <Loader2 className="size-10 animate-spin" aria-hidden="true" />
            <span className="mt-2 text-sm font-medium">Preparing…</span>
          </>
        ) : (
          <span className="relative text-4xl font-bold tracking-wider">SOS</span>
        )}
      </button>

      <div aria-live="assertive" className="w-full max-w-md">
        {phase.kind === 'countdown' && (
          <p className="text-sm font-medium">Your message will be ready in {phase.seconds} seconds.</p>
        )}
        {phase.kind === 'ready' && (
          <div className="flex flex-col gap-3 rounded-xl bg-card p-4 text-left text-sm">
            <p className="font-semibold">Not sent yet. Tap a button below, then press send.</p>
            {!phase.located && <p className="text-muted-foreground">Location was unavailable.</p>}
            {phase.contacts.length === 0 && (
              <p className="text-muted-foreground">No contacts loaded. Share on WhatsApp or call 112.</p>
            )}
            {phase.contacts.map((contact) => (
              <a
                key={contact.id}
                href={`sms:${contact.phone.replace(/[^0-9+]/g, '')}?body=${encodeURIComponent(phase.message)}`}
                className={buttonVariants({ size: 'lg', className: 'px-4' })}
              >
                <MessageSquare aria-hidden="true" /> SMS {contact.name}
              </a>
            ))}
            <a
              href={`https://wa.me/?text=${encodeURIComponent(phase.message)}`}
              target="_blank"
              rel="noreferrer"
              className={buttonVariants({ size: 'lg', variant: 'outline', className: 'px-4' })}
            >
              Share on WhatsApp
            </a>
            <a href="tel:112" className={buttonVariants({ size: 'lg', className: 'bg-destructive px-4 text-destructive-foreground hover:bg-destructive/90' })}>
              <Phone aria-hidden="true" /> Call 112
            </a>
          </div>
        )}
        {phase.kind === 'signed-out' && (
          <div className="flex flex-col gap-3 rounded-xl bg-card p-4 text-left text-sm">
            <div className="flex items-start justify-between gap-2">
              <p className="leading-relaxed">
                <span className="font-semibold">Sign in to alert trusted contacts.</span> You can still call emergency
                services right away.
              </p>
              <button type="button" onClick={cancel} aria-label="Dismiss">
                <X className="size-4 text-muted-foreground" />
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              <a href="tel:112" className={buttonVariants({ size: 'lg', className: 'bg-destructive px-4 text-destructive-foreground hover:bg-destructive/90' })}>
                <Phone aria-hidden="true" /> Call 112
              </a>
              <Link href="/login?next=/emergency" className={buttonVariants({ size: 'lg', variant: 'outline', className: 'px-4' })}>
                Sign in
              </Link>
            </div>
          </div>
        )}
      </div>

      <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <MapPin className="size-3.5" aria-hidden="true" />
        Location is requested only when you send an alert.
      </p>
    </section>
  )
}
