'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { LanguageCode } from '@/lib/api/types'
import { defaultDictionary, dictionaries, languages, type TranslationKey } from './dictionaries'

const STORAGE_KEY = 'nyayasakhi.language'

interface I18nContextValue {
  language: LanguageCode
  setLanguage: (code: LanguageCode) => void
  t: (key: TranslationKey) => string
}

const I18nContext = createContext<I18nContextValue | null>(null)

function isLanguageCode(value: string | null): value is LanguageCode {
  return !!value && languages.some((l) => l.code === value)
}

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<LanguageCode>('en')

  useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY)
    if (isLanguageCode(stored)) setLanguageState(stored)
  }, [])

  useEffect(() => {
    document.documentElement.lang = language
  }, [language])

  const setLanguage = useCallback((code: LanguageCode) => {
    setLanguageState(code)
    window.localStorage.setItem(STORAGE_KEY, code)
  }, [])

  const t = useCallback(
    (key: TranslationKey) => dictionaries[language][key] ?? defaultDictionary[key],
    [language],
  )

  const value = useMemo(() => ({ language, setLanguage, t }), [language, setLanguage, t])
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useI18n() {
  const context = useContext(I18nContext)
  if (!context) throw new Error('useI18n must be used inside <I18nProvider>')
  return context
}
