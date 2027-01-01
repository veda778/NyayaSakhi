/**
 * Authentication service. Never mocked: every call goes to the FastAPI backend,
 * which owns sessions (HttpOnly cookie) and Google OAuth.
 */
import { api, ApiError, BackendNotConfiguredError } from '@/lib/api/client'
import { endpoints } from '@/lib/api/endpoints'
import type {
  AuthResponse,
  ChangePasswordRequest,
  LoginRequest,
  OtpRequestResponse,
  OtpVerifyRequest,
  RegisterRequest,
  ResetPasswordRequest,
  UpdateProfileRequest,
  User,
} from '@/lib/api/types'
import { config } from '@/lib/config'

export const authService = {
  /** Returns the signed-in user, or null when there is no valid session. */
  async getCurrentUser(): Promise<User | null> {
    if (!config.isBackendConfigured) return null
    try {
      return await api.get<User>(endpoints.auth.me)
    } catch (error) {
      if (error instanceof ApiError && (error.status === 401 || error.status === 403)) return null
      throw error
    }
  },

  login: (body: LoginRequest) => api.post<AuthResponse>(endpoints.auth.login, body),
  register: (body: RegisterRequest) => api.post<AuthResponse>(endpoints.auth.register, body),
  logout: () => api.post<void>(endpoints.auth.logout),

  requestOtp: (phone: string) => api.post<OtpRequestResponse>(endpoints.auth.otpRequest, { phone }),
  verifyOtp: (body: OtpVerifyRequest) => api.post<AuthResponse>(endpoints.auth.otpVerify, body),

  forgotPassword: (email: string) => api.post<void>(endpoints.auth.forgotPassword, { email }),
  resetPassword: (body: ResetPasswordRequest) => api.post<void>(endpoints.auth.resetPassword, body),

  updateProfile: (body: UpdateProfileRequest) => api.patch<User>(endpoints.users.me, body),
  changePassword: (body: ChangePasswordRequest) => api.post<void>(endpoints.users.changePassword, body),
  deleteAccount: () => api.delete<void>(endpoints.users.me),

  /**
   * Builds the backend URL that starts the Google OAuth flow.
   * The backend should redirect back to `${siteUrl}/auth/callback?next=...` after setting the session cookie.
   */
  getGoogleLoginUrl(next = '/dashboard'): string {
    if (!config.isBackendConfigured) throw new BackendNotConfiguredError()
    const origin = config.siteUrl || window.location.origin
    const redirect = `${origin}/auth/callback?next=${encodeURIComponent(next)}`
    return `${config.apiBaseUrl}${endpoints.auth.googleLogin}?redirect_uri=${encodeURIComponent(redirect)}`
  },
}
