'use client'

import useSWRMutation from 'swr/mutation'
import { ClipboardList, SearchX } from 'lucide-react'
import { EmptyState, ErrorState, LoadingState } from '@/components/shared/states'
import { getErrorMessage } from '@/lib/api/client'
import type { EligibilityProfile } from '@/lib/api/types'
import { schemeService } from '@/lib/services'
import { EligibilityForm } from './eligibility-form'
import { SchemeCard } from './scheme-card'

export function SchemeFinder() {
  const { trigger, data, error, isMutating, reset } = useSWRMutation(
    'schemes/eligibility',
    (_key: string, { arg }: { arg: EligibilityProfile }) => schemeService.checkEligibility(arg),
  )

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,420px)_1fr]">
      <div className="lg:sticky lg:top-24 lg:self-start">
        <EligibilityForm pending={isMutating} onSubmit={(profile) => trigger(profile).catch(() => {})} />
      </div>

      <section aria-live="polite" aria-busy={isMutating} className="flex flex-col gap-4">
        {isMutating ? (
          <LoadingState label="Matching your profile with government schemes…" className="py-24" />
        ) : error ? (
          <ErrorState message={getErrorMessage(error)} onRetry={() => reset()} />
        ) : !data ? (
          <EmptyState
            icon={ClipboardList}
            title="Your recommendations will appear here"
            description="Fill in the form and we will match you with central government schemes, ranked by how well you fit."
            className="py-20"
          />
        ) : data.schemes.length === 0 ? (
          <EmptyState
            icon={SearchX}
            title="No matching schemes found"
            description="Try adjusting your details. New schemes are added regularly from official portals."
          />
        ) : (
          <>
            <h2 className="font-semibold">
              {data.total} {data.total === 1 ? 'scheme' : 'schemes'} you may be eligible for
            </h2>
            <div className="grid gap-4 xl:grid-cols-2">
              {data.schemes.map((s) => (
                <SchemeCard key={s.id} scheme={s} />
              ))}
            </div>
          </>
        )}
      </section>
    </div>
  )
}
