'use client'

import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import type { TranslationKey } from '@/lib/i18n/dictionaries'
import { useI18n } from '@/lib/i18n/i18n-provider'
import { appNavItems } from '@/lib/navigation'
import { cn } from '@/lib/utils'

const descriptions: Record<string, TranslationKey> = {
  '/schemes': 'module.schemes.desc',
  '/assistant': 'module.assistant.desc',
  '/emergency': 'module.emergency.desc',
  '/documents': 'module.documents.desc',
  '/languages': 'module.languages.desc',
}

const modules = appNavItems.filter((i) => i.href in descriptions)

export function ModulesSection() {
  const { t } = useI18n()
  return (
    <section aria-labelledby="modules-heading" className="bg-muted py-20">
      <div className="mx-auto flex max-w-7xl flex-col gap-10 px-4 md:px-6">
        <div className="flex max-w-2xl flex-col gap-3">
          <h2 id="modules-heading" className="font-serif text-3xl font-semibold tracking-tight text-balance md:text-4xl">
            Everything you need, in one trusted place
          </h2>
          <p className="leading-relaxed text-muted-foreground text-pretty">
            Five tools built around the questions women in India ask most — from money and housing to safety and
            court papers.
          </p>
        </div>
        <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {modules.map((m) => {
            const isEmergency = m.href === '/emergency'
            return (
              <li key={m.href} className={cn(m.href === '/assistant' && 'lg:row-span-2')}>
                <Link
                  href={m.href}
                  className={cn(
                    'group flex h-full flex-col gap-4 rounded-2xl border bg-card p-6 transition-all hover:-translate-y-0.5 hover:shadow-md focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
                    m.href === '/assistant' && 'bg-primary text-primary-foreground',
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={cn(
                        'flex size-11 items-center justify-center rounded-xl',
                        m.href === '/assistant'
                          ? 'bg-primary-foreground/15 text-primary-foreground'
                          : isEmergency
                            ? 'bg-destructive/10 text-destructive'
                            : 'bg-secondary text-primary',
                      )}
                    >
                      <m.icon className="size-5" aria-hidden="true" />
                    </span>
                    <ArrowUpRight
                      className="size-5 opacity-50 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
                      aria-hidden="true"
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <h3 className="text-lg font-semibold">{t(m.labelKey)}</h3>
                    <p
                      className={cn(
                        'leading-relaxed text-pretty',
                        m.href === '/assistant' ? 'text-primary-foreground/85' : 'text-muted-foreground',
                      )}
                    >
                      {t(descriptions[m.href])}
                    </p>
                  </div>
                  {m.href === '/assistant' && (
                    <div className="mt-auto flex flex-col gap-2 pt-4">
                      {['Is dowry illegal?', 'How do I file a Zero FIR?', 'What is the POSH Act?'].map((q) => (
                        <span
                          key={q}
                          className="w-fit rounded-full bg-primary-foreground/15 px-3 py-1.5 text-sm text-primary-foreground"
                        >
                          {q}
                        </span>
                      ))}
                    </div>
                  )}
                </Link>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
