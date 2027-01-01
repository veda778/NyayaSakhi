'use client'

import useSWR from 'swr'
import { authService } from '@/lib/services/auth'

export const SESSION_KEY = 'auth/me'

/** Session state comes only from the backend's /auth/me endpoint. */
export function useSession() {
  const { data, error, isLoading, mutate } = useSWR(SESSION_KEY, () => authService.getCurrentUser(), {
    revalidateOnFocus: true,
    shouldRetryOnError: false,
  })

  return {
    user: data ?? null,
    isAuthenticated: !!data,
    isLoading,
    error: error as Error | undefined,
    refresh: mutate,
  }
}
