import { FileText, Landmark, Languages, LayoutDashboard, MessageCircleQuestion, Siren, UserRound } from 'lucide-react'
import type { TranslationKey } from '@/lib/i18n/dictionaries'

export interface NavItem {
  href: string
  labelKey: TranslationKey
  icon: typeof LayoutDashboard
  /** Requires a signed-in user. Public modules stay usable so help is never locked behind a login. */
  protected?: boolean
}

export const appNavItems: NavItem[] = [
  { href: '/dashboard', labelKey: 'nav.dashboard', icon: LayoutDashboard, protected: true },
  { href: '/schemes', labelKey: 'nav.schemes', icon: Landmark },
  { href: '/assistant', labelKey: 'nav.assistant', icon: MessageCircleQuestion },
  { href: '/emergency', labelKey: 'nav.emergency', icon: Siren },
  { href: '/documents', labelKey: 'nav.documents', icon: FileText },
  { href: '/languages', labelKey: 'nav.languages', icon: Languages },
  { href: '/profile', labelKey: 'nav.profile', icon: UserRound, protected: true },
]
