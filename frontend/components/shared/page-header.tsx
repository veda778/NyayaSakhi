import type { LucideIcon } from 'lucide-react'

export function PageHeader({
  icon: Icon,
  title,
  description,
  actions,
}: {
  icon?: LucideIcon
  title: string
  description?: string
  actions?: React.ReactNode
}) {
  return (
    <header className="flex flex-col gap-4 border-b pb-6 md:flex-row md:items-end md:justify-between">
      <div className="flex items-start gap-4">
        {Icon && (
          <span className="hidden size-12 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary sm:flex">
            <Icon className="size-6" aria-hidden="true" />
          </span>
        )}
        <div className="flex flex-col gap-1">
          <h1 className="font-serif text-3xl font-semibold tracking-tight text-balance md:text-4xl">{title}</h1>
          {description && (
            <p className="max-w-2xl leading-relaxed text-muted-foreground text-pretty">{description}</p>
          )}
        </div>
      </div>
      {actions && <div className="flex shrink-0 gap-2">{actions}</div>}
    </header>
  )
}
