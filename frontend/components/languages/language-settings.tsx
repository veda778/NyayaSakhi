'use client'

import { Check } from 'lucide-react'
import { dictionaries, defaultDictionary, languages } from '@/lib/i18n/dictionaries'
import { useI18n } from '@/lib/i18n/i18n-provider'
import { cn } from '@/lib/utils'

export function LanguageSettings() {
  const { language, setLanguage, t } = useI18n()

  return (
    <div className="flex flex-col gap-8">
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4" aria-label="Choose your language">
        {languages.map((l) => {
          const selected = l.code === language
          const translated = Object.keys(dictionaries[l.code]).length
          const total = Object.keys(defaultDictionary).length
          return (
            <li key={l.code}>
              <button
                type="button"
                onClick={() => setLanguage(l.code)}
                aria-pressed={selected}
                className={cn(
                  'flex w-full flex-col items-start gap-3 rounded-2xl border p-5 text-left transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
                  selected ? 'border-primary bg-secondary' : 'bg-card hover:border-primary',
                )}
              >
                <div className="flex w-full items-start justify-between">
                  <span lang={l.code} className="text-2xl font-semibold">
                    {l.nativeName}
                  </span>
                  {selected && (
                    <span className="flex size-6 items-center justify-center rounded-full bg-primary text-primary-foreground">
                      <Check className="size-4" aria-hidden="true" />
                    </span>
                  )}
                </div>
                <span className="text-sm text-muted-foreground">
                  {l.name} · {l.script} script
                </span>
                <span className="text-xs text-muted-foreground">
                  {l.code === 'en' ? 'Complete' : translated >= total ? 'Complete' : `Interface ${Math.round((translated / total) * 100)}% translated`}
                </span>
              </button>
            </li>
          )
        })}
      </ul>

      <section aria-labelledby="preview-heading" className="flex flex-col gap-4 rounded-2xl border bg-card p-6">
        <h2 id="preview-heading" className="text-sm font-semibold tracking-wide text-muted-foreground uppercase">
          Preview
        </h2>
        <p className="font-serif text-3xl font-semibold text-balance">{t('hero.title')}</p>
        <p className="leading-relaxed text-muted-foreground">{t('hero.subtitle')}</p>
        <p className="rounded-lg bg-muted px-4 py-3 text-sm leading-relaxed">{t('common.disclaimer')}</p>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {[
          { title: 'Interface', body: 'Menus, buttons and key guidance switch instantly. Untranslated text falls back to English.' },
          { title: 'AI answers', body: 'Your language is sent with every question so the legal assistant can reply in it.' },
          { title: 'Saved to your account', body: 'When signed in, your preferred language is stored in your profile across devices.' },
        ].map((c) => (
          <div key={c.title} className="flex flex-col gap-2 rounded-2xl bg-muted p-5">
            <h3 className="font-semibold">{c.title}</h3>
            <p className="text-sm leading-relaxed text-muted-foreground">{c.body}</p>
          </div>
        ))}
      </section>
    </div>
  )
}
