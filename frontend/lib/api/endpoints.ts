/**
 * Every backend route the frontend calls, in one place.
 * Paths are relative to NEXT_PUBLIC_API_BASE_URL. Rename here to match your FastAPI routers.
 */
export const endpoints = {
  auth: {
    register: '/auth/register',
    login: '/auth/login',
    logout: '/auth/logout',
    me: '/auth/me',
    googleLogin: '/auth/google/login',
    otpRequest: '/auth/otp/request',
    otpVerify: '/auth/otp/verify',
    forgotPassword: '/auth/forgot-password',
    resetPassword: '/auth/reset-password',
  },
  users: {
    me: '/users/me',
    changePassword: '/users/me/change-password',
  },
  dashboard: {
    summary: '/dashboard/summary',
  },
  schemes: {
    eligibility: '/schemes/eligibility',
    detail: (id: string) => `/schemes/${encodeURIComponent(id)}`,
  },
  legalAssistant: {
    chat: '/legal-assistant/chat',
  },
  emergency: {
    sos: '/emergency/sos',
    helplines: '/emergency/helplines',
    contacts: '/emergency/contacts',
    contact: (id: string) => `/emergency/contacts/${encodeURIComponent(id)}`,
  },
  documents: {
    list: '/documents',
    upload: '/documents/upload',
    explanation: (id: string) => `/documents/${encodeURIComponent(id)}/explanation`,
    remove: (id: string) => `/documents/${encodeURIComponent(id)}`,
    checklists: '/documents/checklists',
  },
} as const
