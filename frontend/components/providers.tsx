'use client'

import { SWRConfig } from 'swr'
import { Toaster } from '@/components/ui/sonner'
import { I18nProvider } from '@/lib/i18n/i18n-provider'

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SWRConfig value={{ revalidateOnFocus: false }}>
      <I18nProvider>
        {children}
        <Toaster position="top-center" richColors />
      </I18nProvider>
    </SWRConfig>
  )
}
