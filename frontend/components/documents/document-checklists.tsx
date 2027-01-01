'use client'

import useSWR from 'swr'
import { useState } from 'react'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { Progress } from '@/components/ui/progress'
import { ErrorState, LoadingState } from '@/components/shared/states'
import { getErrorMessage } from '@/lib/api/client'
import { documentService } from '@/lib/services'
import { cn } from '@/lib/utils'

export function DocumentChecklists() {
  const { data, error, isLoading, mutate } = useSWR('documents/checklists', documentService.getChecklists)
  const [activeId, setActiveId] = useState<string>()
  const [checked, setChecked] = useState<Record<string, boolean>>({})

  if (isLoading) return <LoadingState />
  if (error) return <ErrorState message={getErrorMessage(error)} onRetry={() => mutate()} />
  if (!data?.length) return null

  const active = data.find((c) => c.id === activeId) ?? data[0]
  const done = active.items.filter((i) => checked[i.id]).length
  const percent = Math.round((done / active.items.length) * 100)

  return (
    <section aria-labelledby="checklists-heading" className="flex flex-col gap-4">
      <h2 id="checklists-heading" className="text-lg font-semibold">
        What documents do I need?
      </h2>
      <div className="flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Checklist type">
        {data.map((c) => (
          <button
            key={c.id}
            type="button"
            role="tab"
            aria-selected={c.id === active.id}
            onClick={() => setActiveId(c.id)}
            className={cn(
              'shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition-colors',
              c.id === active.id ? 'border-primary bg-primary text-primary-foreground' : 'bg-background hover:border-primary',
            )}
          >
            {c.title}
          </button>
        ))}
      </div>
      <div role="tabpanel" className="flex flex-col gap-4 rounded-2xl border bg-card p-5">
        <div className="flex flex-col gap-1">
          <h3 className="font-semibold">{active.title}</h3>
          <p className="text-sm leading-relaxed text-muted-foreground">{active.description}</p>
        </div>
        <div className="flex items-center gap-3">
          <Progress value={percent} className="flex-1" aria-label="Checklist progress" />
          <span className="text-sm font-medium tabular-nums text-muted-foreground">
            {done}/{active.items.length}
          </span>
        </div>
        <ul className="flex flex-col gap-2">
          {active.items.map((item) => (
            <li key={item.id} className="flex items-start gap-3 rounded-lg px-2 py-2 hover:bg-muted">
              <Checkbox
                id={item.id}
                checked={!!checked[item.id]}
                onCheckedChange={(v) => setChecked((c) => ({ ...c, [item.id]: v === true }))}
                className="mt-0.5"
              />
              <Label htmlFor={item.id} className="flex flex-1 flex-col items-start gap-0.5 font-normal">
                <span className={cn('font-medium', checked[item.id] && 'text-muted-foreground line-through')}>
                  {item.label}
                </span>
                {item.note && <span className="text-xs text-muted-foreground">{item.note}</span>}
              </Label>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
