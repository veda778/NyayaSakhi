/** Client-side checks for fast feedback. The backend must re-validate every field. */

export function validateEmail(value: string): string | undefined {
  if (!value.trim()) return 'Enter your email address.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim())) return 'Enter a valid email address.'
}

export function validatePassword(value: string): string | undefined {
  if (value.length < 8) return 'Use at least 8 characters.'
  if (!/[A-Za-z]/.test(value) || !/\d/.test(value)) return 'Include at least one letter and one number.'
  if (value.length > 128) return 'Use 128 characters or fewer.'
}

/** Accepts a 10-digit Indian mobile number, with or without +91. Returns E.164 or undefined. */
export function normalizeIndianPhone(value: string): string | undefined {
  const digits = value.replace(/\D/g, '').replace(/^91(?=\d{10}$)/, '')
  return /^[6-9]\d{9}$/.test(digits) ? `+91${digits}` : undefined
}

export function validateName(value: string): string | undefined {
  const v = value.trim()
  if (v.length < 2) return 'Enter your full name.'
  if (v.length > 80) return 'Use 80 characters or fewer.'
}

/** Only allow same-site relative redirects after login. */
export function safeNextPath(next: string | null | undefined, fallback = '/dashboard'): string {
  if (!next || !next.startsWith('/') || next.startsWith('//') || next.startsWith('/\\')) return fallback
  return next
}
