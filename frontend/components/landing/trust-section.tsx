'use client'

import Link from 'next/link'
import { BookOpenCheck, Landmark, Lock } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button'
import { languages } from '@/lib/i18n/dictionaries'
import { useI18n } from '@/lib/i18n/i18n-provider'
import { cn } from '@/lib/utils'

const principles = [
  {
    icon: BookOpenCheck,
    title: 'Grounded in the law',
    body: 'Answers cite the actual Act and section — including the new Bharatiya Nyaya Sanhita — so you can verify them.',
  },
  {
    icon: Landmark,
    title: 'Official sources only',
    body: 'Scheme details and application links come from Government of India portals, never third-party agents.',
  },
  {
    icon: Lock,
    title: 'Private by design',
    body: 'Chats and documents are saved to your account. AI answers use an outside AI service, so leave out names and ID numbers.',
  },
]

export function TrustSection() {
  const { language, setLanguage } = useI18n()
  return (
    <>
      <section aria-labelledby="trust-heading" className="mx-auto max-w-7xl px-4 py-20 md:px-6">
        <h2 id="trust-heading" className="sr-only">
          Why trust NyayaSakhi
        </h2>
        <ul className="grid gap-10 md:grid-cols-3">
          {principles.map((p) => (
            <li key={p.title} className="flex flex-col gap-3">
              <p.icon className="size-6 text-primary" aria-hidden="true" />
              <h3 className="font-serif text-xl font-semibold">{p.title}</h3>
              <p className="leading-relaxed text-muted-foreground">{p.body}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="lang-heading" className="border-y bg-secondary py-14">
        <div className="mx-auto flex max-w-7xl flex-col items-center gap-6 px-4 text-center md:px-6">
          <h2 id="lang-heading" className="font-serif text-2xl font-semibold text-secondary-foreground text-balance">
            Speak in the language you think in
          </h2>
          <div className="flex flex-wrap justify-center gap-2">
            {languages.map((l) => (
              <button
                key={l.code}
                type="button"
                onClick={() => setLanguage(l.code)}
                aria-pressed={language === l.code}
                lang={l.code}
                className={cn(
                  'rounded-full border px-4 py-2 text-base font-medium transition-colors',
                  language === l.code
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-border bg-background text-foreground hover:border-primary',
                )}
              >
                {l.nativeName}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 md:px-6">
        <div className="flex flex-col items-start gap-6 rounded-3xl bg-primary px-6 py-12 text-primary-foreground md:flex-row md:items-center md:justify-between md:px-12">
          <div className="flex max-w-xl flex-col gap-2">
            <h2 className="font-serif text-3xl font-semibold text-balance">Keep your schemes, chats and documents safe</h2>
            <p className="leading-relaxed text-primary-foreground/85">
              Create a free account to ask legal questions, understand documents and add trusted emergency contacts.
            </p>
          </div>
          <Link
            href="/register"
            className={buttonVariants({
              variant: 'secondary',
              className: 'h-12 px-6 text-base',
            })}
          >
            Create free account
          </Link>
        </div>
      </section>
    </>
  )
}
