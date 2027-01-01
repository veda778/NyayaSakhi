import type { Metadata } from 'next'
import { Landmark } from 'lucide-react'
import { PageHeader } from '@/components/shared/page-header'
import { SchemeFinder } from '@/components/schemes/scheme-finder'

export const metadata: Metadata = {
  title: 'Government Scheme Finder',
  description: 'Check your eligibility for central government schemes for women and get official application links.',
}

export default function SchemesPage() {
  return (
    <>
      <PageHeader
        icon={Landmark}
        title="Government Scheme Finder"
        description="Tell us a little about yourself. We will show schemes you are likely eligible for, why you qualify, and where to apply officially."
      />
      <SchemeFinder />
    </>
  )
}
