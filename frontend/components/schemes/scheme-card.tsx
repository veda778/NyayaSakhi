'use client'

import { useState } from 'react'
import { Check, ChevronDown, ExternalLink, FileText } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { buttonVariants } from '@/components/ui/button'
import type { Scheme } from '@/lib/api/types'
import { cn } from '@/lib/utils'

const categoryLabels: Record<Scheme['category'], string> = {
  financial: 'Savings & finance',
  education: 'Education',
  health: 'Health & nutrition',
  housing: 'Housing',
  livelihood: 'Livelihood',
  safety: 'Safety & support',
}

export function SchemeCard({ scheme }: { scheme: Scheme }) {
  const [open, setOpen] = useState(false)
  const detailsId = `scheme-${scheme.id}-details`

  return (
    <article className="flex flex-col gap-4 rounded-2xl border bg-card p-5">
      <div className="flex items-start justify-between gap-4">
        <div className="flex flex-col gap-2">
          <Badge variant="secondary" className="w-fit">
            {categoryLabels[scheme.category]}
          </Badge>
          <h3 className="text-lg leading-snug font-semibold text-balance">{scheme.name}</h3>
          <p className="text-sm text-muted-foreground">{scheme.ministry}</p>
        </div>
        <div className="flex shrink-0 flex-col items-center rounded-xl bg-accent px-3 py-2 text-accent-foreground">
          <span className="text-xl font-semibold tabular-nums">{scheme.match_score}%</span>
          <span className="text-xs">match</span>
        </div>
      </div>

      <p className="leading-relaxed text-pretty">{scheme.summary}</p>

      <ul className="flex flex-col gap-1.5" aria-label="Why you may qualify">
        {scheme.match_reasons.map((r) => (
          <li key={r} className="flex items-start gap-2 text-sm text-secondary-foreground">
            <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
            {r}
          </li>
        ))}
      </ul>

      {open && (
        <div id={detailsId} className="grid gap-4 rounded-xl bg-muted p-4 sm:grid-cols-2">
          <div className="flex flex-col gap-2">
            <h4 className="text-sm font-semibold">Benefits</h4>
            <ul className="flex flex-col gap-1.5 text-sm leading-relaxed text-muted-foreground">
              {scheme.benefits.map((b) => (
                <li key={b}>• {b}</li>
              ))}
            </ul>
          </div>
          <div className="flex flex-col gap-2">
            <h4 className="text-sm font-semibold">Documents to keep ready</h4>
            <ul className="flex flex-col gap-1.5 text-sm text-muted-foreground">
              {scheme.documents_required.map((d) => (
                <li key={d} className="flex items-start gap-2">
                  <FileText className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
                  {d}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t pt-4">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls={detailsId}
          className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
        >
          {open ? 'Hide details' : 'Benefits & documents'}
          <ChevronDown className={cn('size-4 transition-transform', open && 'rotate-180')} aria-hidden="true" />
        </button>
        <a
          href={scheme.official_url}
          target="_blank"
          rel="noopener noreferrer"
          className={buttonVariants({ size: 'lg', className: 'px-4' })}
        >
          Apply on official site
          <ExternalLink aria-hidden="true" />
          <span className="sr-only">(opens in a new tab)</span>
        </a>
      </div>
    </article>
  )
}
