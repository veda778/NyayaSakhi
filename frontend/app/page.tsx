import { Hero } from '@/components/landing/hero'
import { ModulesSection } from '@/components/landing/modules-section'
import { TrustSection } from '@/components/landing/trust-section'
import { SiteFooter } from '@/components/layout/site-footer'
import { SiteHeader } from '@/components/layout/site-header'

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main id="main">
        <Hero />
        <ModulesSection />
        <TrustSection />
      </main>
      <SiteFooter />
    </>
  )
}
