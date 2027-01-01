'use client'

import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, Phone, ShieldCheck } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button'
import { useI18n } from '@/lib/i18n/i18n-provider'

export function Hero() {
  const { t } = useI18n()
  return (
    <section className="relative overflow-hidden">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-14 md:px-6 lg:grid-cols-2 lg:py-24">
        <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
          <p className="inline-flex w-fit items-center gap-2 rounded-full bg-accent px-3 py-1 text-sm font-medium text-accent-foreground">
            <ShieldCheck className="size-4" aria-hidden="true" />
            {t('hero.eyebrow')}
          </p>
          <h1 className="font-serif text-4xl leading-tight font-semibold tracking-tight text-balance md:text-6xl">
            {t('hero.title')}
          </h1>
          <p className="max-w-xl text-lg leading-relaxed text-muted-foreground text-pretty">{t('hero.subtitle')}</p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link href="/assistant" className={buttonVariants({ className: 'h-12 px-6 text-base' })}>
              {t('hero.ctaPrimary')}
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <Link
              href="/schemes"
              className={buttonVariants({ variant: 'outline', className: 'h-12 border-primary/30 px-6 text-base' })}
            >
              {t('hero.ctaSecondary')}
            </Link>
          </div>
          <a
            href="tel:112"
            className="inline-flex w-fit items-center gap-2 text-sm font-medium text-destructive underline-offset-4 hover:underline"
          >
            <Phone className="size-4" aria-hidden="true" />
            {t('sos.hint')}
          </a>
        </div>
        <div className="relative animate-in fade-in zoom-in-95 duration-1000">
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-secondary">
            <Image
              src="/images/hero-community.png"
              alt="Women of different ages reading a document together and discussing it on a phone"
              fill
              priority
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
            />
          </div>
          <figure className="absolute -bottom-6 left-4 max-w-xs rounded-2xl border bg-card p-4 shadow-lg md:-left-6">
            <blockquote className="text-sm leading-relaxed text-card-foreground">
              {'"Can my in-laws make me leave our home?"'}
            </blockquote>
            <figcaption className="mt-2 text-xs leading-relaxed text-muted-foreground">
              No. Under Section 17 of the Domestic Violence Act, you have the right to live in the shared household.
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  )
}
