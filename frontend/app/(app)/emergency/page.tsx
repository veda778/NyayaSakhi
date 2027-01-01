import type { Metadata } from 'next'
import { Siren } from 'lucide-react'
import { HelplineList } from '@/components/emergency/helpline-list'
import { SosPanel } from '@/components/emergency/sos-panel'
import { TrustedContacts } from '@/components/emergency/trusted-contacts'
import { PageHeader } from '@/components/shared/page-header'

export const metadata: Metadata = {
  title: 'Emergency Support',
  description: 'SOS alerts, verified women and emergency helplines in India, and trusted contact management.',
}

export default function EmergencyPage() {
  return (
    <>
      <PageHeader
        icon={Siren}
        title="Emergency Support"
        description="Help is one tap away. These national helplines are free to call from any phone in India."
      />
      <div className="grid gap-8 lg:grid-cols-[minmax(0,380px)_1fr]">
        <SosPanel />
        <HelplineList />
      </div>
      <TrustedContacts />
    </>
  )
}
