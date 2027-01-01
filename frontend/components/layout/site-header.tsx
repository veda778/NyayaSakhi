'use client'

import Link from 'next/link'
import { useState } from 'react'
import { Menu, X } from 'lucide-react'
import { Logo } from '@/components/brand/logo'
import { UserMenu } from '@/components/auth/user-menu'
import { LanguageSwitcher } from '@/components/shared/language-switcher'
import { Button } from '@/components/ui/button'
import { useI18n } from '@/lib/i18n/i18n-provider'
import { appNavItems } from '@/lib/navigation'

const publicLinks = appNavItems.filter((i) => !i.protected && i.href !== '/languages')

export function SiteHeader() {
  const { t } = useI18n()
  const [open, setOpen] = useState(false)

  return (
    <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 md:px-6">
        <Logo />
        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {publicLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              {t(item.labelKey)}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-2 lg:flex">
          <LanguageSwitcher />
          <UserMenu />
        </div>
        <Button
          variant="ghost"
          size="icon-lg"
          className="lg:hidden"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? 'Close menu' : 'Open menu'}
        >
          {open ? <X /> : <Menu />}
        </Button>
      </div>
      {open && (
        <div id="mobile-nav" className="border-t bg-background lg:hidden">
          <nav aria-label="Mobile" className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-4">
            {publicLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="flex items-center gap-3 rounded-lg px-3 py-3 font-medium hover:bg-muted"
              >
                <item.icon className="size-5 text-primary" aria-hidden="true" />
                {t(item.labelKey)}
              </Link>
            ))}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t pt-4">
              <LanguageSwitcher />
              <UserMenu />
            </div>
          </nav>
        </div>
      )}
    </header>
  )
}
