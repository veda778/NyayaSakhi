'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { LockKeyhole, Menu, Phone, X } from 'lucide-react'
import { Logo } from '@/components/brand/logo'
import { UserMenu } from '@/components/auth/user-menu'
import { LanguageSwitcher } from '@/components/shared/language-switcher'
import { Button } from '@/components/ui/button'
import { useSession } from '@/hooks/use-session'
import { useI18n } from '@/lib/i18n/i18n-provider'
import { appNavItems } from '@/lib/navigation'
import { cn } from '@/lib/utils'

function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname()
  const { t } = useI18n()
  const { isAuthenticated } = useSession()

  return (
    <nav aria-label="App" className="flex flex-col gap-1">
      {appNavItems.map((item) => {
        const active = pathname === item.href || pathname.startsWith(`${item.href}/`)
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={active ? 'page' : undefined}
            className={cn(
              'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
              active
                ? 'bg-primary text-primary-foreground'
                : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
            )}
          >
            <item.icon className="size-5" aria-hidden="true" />
            <span className="flex-1">{t(item.labelKey)}</span>
            {item.protected && !isAuthenticated && (
              <LockKeyhole className="size-3.5 opacity-60" aria-label="Sign-in required" />
            )}
          </Link>
        )
      })}
    </nav>
  )
}

function EmergencyStrip() {
  const { t } = useI18n()
  return (
    <a
      href="tel:112"
      className="flex items-center gap-3 rounded-xl bg-destructive px-3 py-3 text-sm font-semibold text-destructive-foreground hover:bg-destructive/90"
    >
      <Phone className="size-4" aria-hidden="true" />
      {t('sos.hint')}
    </a>
  )
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false)

  return (
    <div className="flex min-h-dvh">
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col gap-6 border-r bg-sidebar p-4 lg:flex">
        <Logo className="px-2 pt-1" />
        <div className="flex-1 overflow-y-auto">
          <SidebarNav />
        </div>
        <EmergencyStrip />
      </aside>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation">
          <button
            type="button"
            className="absolute inset-0 bg-foreground/30"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
          />
          <div className="relative flex h-full w-72 max-w-[85vw] flex-col gap-6 bg-sidebar p-4 shadow-xl animate-in slide-in-from-left">
            <div className="flex items-center justify-between">
              <Logo />
              <Button variant="ghost" size="icon-lg" onClick={() => setOpen(false)} aria-label="Close menu">
                <X />
              </Button>
            </div>
            <div className="flex-1 overflow-y-auto">
              <SidebarNav onNavigate={() => setOpen(false)} />
            </div>
            <EmergencyStrip />
          </div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b bg-background/90 px-4 backdrop-blur md:px-8">
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon-lg"
              className="lg:hidden"
              onClick={() => setOpen(true)}
              aria-label="Open menu"
            >
              <Menu />
            </Button>
            <Logo className="lg:hidden" />
          </div>
          <div className="flex items-center gap-2">
            <LanguageSwitcher className="hidden sm:flex" />
            <UserMenu compact />
          </div>
        </header>
        <main id="main" className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-4 py-8 md:px-8">
          {children}
        </main>
      </div>
    </div>
  )
}
