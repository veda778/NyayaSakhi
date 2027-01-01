import type { Metadata } from 'next'
import { Languages } from 'lucide-react'
import { LanguageSettings } from '@/components/languages/language-settings'
import { PageHeader } from '@/components/shared/page-header'

export const metadata: Metadata = {
  title: 'Languages',
  description: 'Use NyayaSakhi in English, Hindi, Kannada, Telugu, Tamil, Marathi, Bengali and Malayalam.',
}

export default function LanguagesPage() {
  return (
    <>
      <PageHeader
        icon={Languages}
        title="Multilingual Support"
        description="Choose the language you are most comfortable reading. Legal help should never be lost in translation."
      />
      <LanguageSettings />
    </>
  )
}
