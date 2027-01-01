import type { Metadata } from 'next'
import { MessageCircleQuestion } from 'lucide-react'
import { LegalChat } from '@/components/assistant/legal-chat'
import { PageHeader } from '@/components/shared/page-header'

export const metadata: Metadata = {
  title: 'AI Legal Assistant',
  description: 'Ask questions about Indian law in plain language and get simple explanations with legal citations.',
}

export default function AssistantPage() {
  return (
    <>
      <PageHeader
        icon={MessageCircleQuestion}
        title="AI Legal Assistant"
        description="Plain-language explanations of Indian laws, acts and your rights — with the exact provisions cited."
      />
      <LegalChat />
    </>
  )
}
