import { config } from '@/lib/config'

export class ApiError extends Error {
  status: number
  details?: unknown

  constructor(message: string, status: number, details?: unknown) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.details = details
  }
}

export class BackendNotConfiguredError extends ApiError {
  constructor() {
    super(
      'The backend is not connected yet. Set NEXT_PUBLIC_API_BASE_URL to your FastAPI server URL.',
      503,
    )
    this.name = 'BackendNotConfiguredError'
  }
}

type RequestOptions = Omit<RequestInit, 'body'> & {
  body?: unknown
  /** Value sent as Accept-Language so the backend can answer in the user's language. */
  language?: string
}

function currentLanguage(): string | undefined {
  if (typeof document === 'undefined') return undefined
  return document.documentElement.lang || undefined
}

/** FastAPI returns `{ detail: string }` or `{ detail: [{ msg }] }` for errors. */
function extractErrorMessage(payload: unknown, fallback: string): string {
  if (payload && typeof payload === 'object' && 'detail' in payload) {
    const detail = (payload as { detail: unknown }).detail
    if (typeof detail === 'string') return detail
    if (Array.isArray(detail) && detail[0] && typeof detail[0] === 'object' && 'msg' in detail[0]) {
      return String((detail[0] as { msg: unknown }).msg)
    }
  }
  if (payload && typeof payload === 'object' && 'message' in payload) {
    return String((payload as { message: unknown }).message)
  }
  return fallback
}

/**
 * Single fetch wrapper for the FastAPI backend.
 * Uses cookie-based sessions (`credentials: 'include'`), so the backend should set an
 * HttpOnly session cookie and allow this origin via CORS with `allow_credentials=True`.
 */
export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  if (!config.isBackendConfigured) throw new BackendNotConfiguredError()

  const { body, language, headers, ...rest } = options
  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), config.requestTimeoutMs)
  const lang = language ?? currentLanguage()

  try {
    const response = await fetch(`${config.apiBaseUrl}${path}`, {
      ...rest,
      credentials: 'include',
      signal: rest.signal ?? controller.signal,
      headers: {
        Accept: 'application/json',
        ...(isFormData || body === undefined ? {} : { 'Content-Type': 'application/json' }),
        ...(lang ? { 'Accept-Language': lang } : {}),
        ...headers,
      },
      body: body === undefined ? undefined : isFormData ? (body as FormData) : JSON.stringify(body),
    })

    if (response.status === 204) return undefined as T

    const contentType = response.headers.get('content-type') ?? ''
    const payload: unknown = contentType.includes('application/json')
      ? await response.json().catch(() => null)
      : await response.text().catch(() => null)

    if (!response.ok) {
      throw new ApiError(
        extractErrorMessage(payload, `Request failed (${response.status})`),
        response.status,
        payload,
      )
    }
    return payload as T
  } catch (error) {
    if (error instanceof ApiError) throw error
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new ApiError('The server took too long to respond. Please try again.', 408)
    }
    throw new ApiError('Could not reach the server. Check your connection and try again.', 0)
  } finally {
    clearTimeout(timeout)
  }
}

export const api = {
  get: <T>(path: string, options?: RequestOptions) => apiRequest<T>(path, { ...options, method: 'GET' }),
  post: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    apiRequest<T>(path, { ...options, method: 'POST', body }),
  patch: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    apiRequest<T>(path, { ...options, method: 'PATCH', body }),
  delete: <T>(path: string, options?: RequestOptions) => apiRequest<T>(path, { ...options, method: 'DELETE' }),
}

export function getErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message
  return 'Something went wrong. Please try again.'
}

/** Small artificial delay so mock responses exercise loading states like the real API. */
export function mockDelay<T>(value: T, ms = 700): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(value), ms))
}
