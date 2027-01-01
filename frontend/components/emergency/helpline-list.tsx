'use client'

import useSWR from 'swr'
import { Phone } from 'lucide-react'
import { ErrorState, LoadingState } from '@/components/shared/states'
import { getErrorMessage } from '@/lib/api/client'
import { useI18n } from '@/lib/i18n/i18n-provider'
import { emergencyService } from '@/lib/services'

export function HelplineList() {
  const { t } = useI18n()
  const { data, error, isLoading, mutate } = useSWR('emergency/helplines', emergencyService.getHelplines)

  return (
    <section aria-labelledby="helplines-heading" className="flex flex-col gap-4">
      <h2 id="helplines-heading" className="text-lg font-semibold">
        {t('helplines.title')}
      </h2>
      {isLoading ? (
        <LoadingState />
      ) : error ? (
        <ErrorState message={getErrorMessage(error)} onRetry={() => mutate()} />
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {data?.map((h) => (
            <li key={h.id}>
              <a
                href={`tel:${h.number}`}
                className="group flex h-full items-start gap-4 rounded-2xl border bg-card p-4 transition-colors hover:border-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
              >
                <span className="flex min-w-16 flex-col items-center rounded-xl bg-secondary px-2 py-2 text-secondary-foreground">
                  <span className="text-lg font-bold tabular-nums">{h.number}</span>
                  <span className="text-[11px]">{h.available}</span>
                </span>
                <span className="flex flex-1 flex-col gap-1">
                  <span className="font-semibold">{h.name}</span>
                  <span className="text-sm leading-relaxed text-muted-foreground">{h.description}</span>
                </span>
                <Phone className="mt-1 size-4 text-primary opacity-60 group-hover:opacity-100" aria-label={`Call ${h.number}`} />
              </a>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
