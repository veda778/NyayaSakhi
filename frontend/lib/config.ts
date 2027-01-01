/**
 * Centralized runtime configuration.
 * All values come from public env vars so the same build can point at any FastAPI backend.
 * See `.env.example` for the full list.
 */

const rawApiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL?.trim() ?? ''

export const config = {
  appName: 'NyayaSakhi',
  /** Base URL of the Python FastAPI backend, e.g. https://api.nyayasakhi.in/api/v1 */
  apiBaseUrl: rawApiBaseUrl.replace(/\/+$/, ''),
  /** True when a backend URL has been configured. Authentication requires this. */
  isBackendConfigured: rawApiBaseUrl.length > 0,
  /**
   * Feature-module services (schemes, assistant, documents, helplines) fall back to mock data
   * when no backend is configured, or when explicitly enabled. Authentication is never mocked.
   */
  useMockApi: process.env.NEXT_PUBLIC_USE_MOCK_API === 'true' || rawApiBaseUrl.length === 0,
  /** Public URL of this frontend, used for OAuth redirect URIs. */
  siteUrl: (process.env.NEXT_PUBLIC_SITE_URL ?? '').replace(/\/+$/, ''),
  requestTimeoutMs: Number(process.env.NEXT_PUBLIC_API_TIMEOUT_MS ?? 20000),
} as const
