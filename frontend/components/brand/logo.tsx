import Link from 'next/link'
import { Scale } from 'lucide-react'
import { cn } from '@/lib/utils'

export function Logo({ className, href = '/' }: { className?: string; href?: string }) {
  return (
    <Link href={href} className={cn('flex items-center gap-2 rounded-md', className)} aria-label="NyayaSakhi home">
      <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
        <Scale className="size-5" aria-hidden="true" />
      </span>
      <span className="font-serif text-xl font-semibold tracking-tight text-foreground">
        Nyaya<span className="text-primary">Sakhi</span>
      </span>
    </Link>
  )
}
