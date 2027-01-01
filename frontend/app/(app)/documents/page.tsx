import type { Metadata } from 'next'
import { FileText } from 'lucide-react'
import { DocumentChecklists } from '@/components/documents/document-checklists'
import { DocumentWorkspace } from '@/components/documents/document-workspace'
import { PageHeader } from '@/components/shared/page-header'

export const metadata: Metadata = {
  title: 'Document Assistance',
  description: 'Upload legal documents for plain-language explanations and get checklists of documents you need.',
}

export default function DocumentsPage() {
  return (
    <>
      <PageHeader
        icon={FileText}
        title="Document Assistance"
        description="Make sense of legal papers and know exactly what to carry — before you visit a police station, court or government office."
      />
      <DocumentWorkspace />
      <DocumentChecklists />
    </>
  )
}
