'use client'

import Link from 'next/link'
import useSWR from 'swr'
import { ArrowRight, FileText, Landmark, MessageCircleQuestion, Siren } from 'lucide-react'
import { EmptyState, ErrorState, LoadingState } from '@/components/shared/states'
import { useSession } from '@/hooks/use-session'
import { getErrorMessage } from '@/lib/api/client'
import type { ActivityItem } from '@/lib/api/types'
import { useI18n } from '@/lib/i18n/i18n-provider'
import { appNavItems } from '@/lib/navigation'
import { dashboardService } from '@/lib/services'

const activityIcons: Record<ActivityItem['type'], typeof Landmark> = {
  scheme: Landmark,
  assistant: MessageCircleQuestion,
  document: FileText,
  emergency: Siren,
}

function timeAgo(iso: string) {
  const diff = (Date.now() - new Date(iso).getTime()) / 1000
  const rtf = new Intl.RelativeTimeFormat('en-IN', { numeric: 'auto' })
  if (diff < 3600) return rtf.format(-Math.round(diff / 60), 'minute')
  if (diff < 86400) return rtf.format(-Math.round(diff / 3600), 'hour')
  return rtf.format(-Math.round(diff / 86400), 'day')
}

export function DashboardView() {
  const { user } = useSession()
  const { t } = useI18n()
  const { data, error, isLoading, mutate } = useSWR('dashboard/summary', dashboardService.getSummary)
  const firstName = user?.full_name.split(' ')[0] ?? ''

  const quickLinks = appNavItems.filter((i) => ['/assistant', '/schemes', '/documents', '/emergency'].includes(i.href))
  const stats = data
    ? [
        { label: 'Saved schemes', value: data.saved_schemes, href: '/schemes' },
        { label: 'Conversations', value: data.conversations, href: '/assistant' },
        { label: 'Documents', value: data.documents, href: '/documents' },
        { label: 'Trusted contacts', value: data.trusted_contacts, href: '/emergency' },
      ]
    : []

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-1">
        <p className="text-sm font-medium text-primary">Namaste{firstName ? `, ${firstName}` : ''}</p>
        <h1 className="font-serif text-3xl font-semibold tracking-tight text-balance md:text-4xl">
          What do you need help with today?
        </h1>
      </header>

      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {quickLinks.map((q) => (
          <li key={q.href}>
            <Link
              href={q.href}
              className={
                q.href === '/emergency'
                  ? 'flex h-full items-center gap-3 rounded-2xl bg-destructive p-4 font-semibold text-destructive-foreground hover:bg-destructive/90'
                  : 'flex h-full items-center gap-3 rounded-2xl border bg-card p-4 font-semibold hover:border-primary'
              }
            >
              <q.icon className="size-5" aria-hidden="true" />
              <span className="flex-1">{t(q.labelKey)}</span>
              <ArrowRight className="size-4 opacity-60" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>

      {isLoading ? (
        <LoadingState />
      ) : error ? (
        <ErrorState message={getErrorMessage(error)} onRetry={() => mutate()} />
      ) : data ? (
        <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
          <section aria-labelledby="overview-heading" className="flex flex-col gap-3">
            <h2 id="overview-heading" className="font-semibold">
              Your overview
            </h2>
            <dl className="grid grid-cols-2 gap-3">
              {stats.map((s) => (
                <div key={s.label} className="rounded-2xl bg-muted p-4">
                  <dt className="text-sm text-muted-foreground">{s.label}</dt>
                  <dd className="mt-1 font-serif text-3xl font-semibold text-primary tabular-nums">{s.value}</dd>
                </div>
              ))}
            </dl>
          </section>
          <section aria-labelledby="activity-heading" className="flex flex-col gap-3">
            <h2 id="activity-heading" className="font-semibold">
              Recent activity
            </h2>
            {data.recent_activity.length === 0 ? (
              <EmptyState title="Nothing here yet" description="Your recent questions, schemes and uploads will show up here." />
            ) : (
              <ol className="flex flex-col divide-y rounded-2xl border bg-card">
                {data.recent_activity.map((a) => {
                  const Icon = activityIcons[a.type]
                  return (
                    <li key={a.id} className="flex items-center gap-3 px-4 py-3">
                      <span className="flex size-9 items-center justify-center rounded-lg bg-secondary text-primary">
                        <Icon className="size-4" aria-hidden="true" />
                      </span>
                      <span className="flex-1 text-sm font-medium">{a.title}</span>
                      <time dateTime={a.created_at} className="text-xs text-muted-foreground">
                        {timeAgo(a.created_at)}
                      </time>
                    </li>
                  )
                })}
              </ol>
            )}
          </section>
        </div>
      ) : null}
    </div>
  )
}
