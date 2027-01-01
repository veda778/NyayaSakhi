'use client'

import { Languages } from 'lucide-react'
import type { LanguageCode } from '@/lib/api/types'
import { languages } from '@/lib/i18n/dictionaries'
import { useI18n } from '@/lib/i18n/i18n-provider'
import { cn } from '@/lib/utils'

export function LanguageSwitcher({ className }: { className?: string }) {
  const { language, setLanguage, t } = useI18n()

  return (
    <label className={cn('relative flex items-center', className)}>
      <span className="sr-only">{t('common.language')}</span>
      <Languages className="pointer-events-none absolute left-2.5 size-4 text-muted-foreground" aria-hidden="true" />
      <select
        value={language}
        onChange={(e) => setLanguage(e.target.value as LanguageCode)}
        className="h-9 appearance-none rounded-lg border bg-background py-1 pr-3 pl-8 text-sm font-medium text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      >
        {languages.map((l) => (
          <option key={l.code} value={l.code}>
            {l.nativeName}
          </option>
        ))}
      </select>
    </label>
  )
}
