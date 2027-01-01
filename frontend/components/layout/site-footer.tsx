'use client'

import Link from 'next/link'
import { Logo } from '@/components/brand/logo'
import { useI18n } from '@/lib/i18n/i18n-provider'
import { appNavItems } from '@/lib/navigation'

export function SiteFooter() {
  const { t } = useI18n()
  return (
    <footer className="border-t bg-muted">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 md:grid-cols-3 md:px-6">
        <div className="flex flex-col gap-3">
          <Logo />
          <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">{t('common.disclaimer')}</p>
        </div>
        <nav aria-label="Footer" className="flex flex-col gap-2">
          <p className="text-sm font-semibold">Explore</p>
          {appNavItems
            .filter((i) => !i.protected)
            .map((item) => (
              <Link key={item.href} href={item.href} className="text-sm text-muted-foreground hover:text-primary">
                {t(item.labelKey)}
              </Link>
            ))}
        </nav>
        <div className="flex flex-col gap-2">
          <p className="text-sm font-semibold">In an emergency</p>
          <a href="tel:112" className="text-sm text-muted-foreground hover:text-primary">
            National Emergency — 112
          </a>
          <a href="tel:181" className="text-sm text-muted-foreground hover:text-primary">
            Women Helpline — 181
          </a>
          <a href="tel:15100" className="text-sm text-muted-foreground hover:text-primary">
            NALSA Legal Aid — 15100
          </a>
        </div>
      </div>
      <div className="border-t">
        <p className="mx-auto max-w-7xl px-4 py-4 text-xs text-muted-foreground md:px-6">
          © {new Date().getFullYear()} NyayaSakhi. Information sourced from official Government of India portals.
        </p>
      </div>
    </footer>
  )
}
