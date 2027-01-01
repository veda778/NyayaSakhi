'use client'

import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useState } from 'react'
import { Loader2, Mail, Smartphone } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { FormAlert, FormField } from '@/components/shared/form-field'
import { useSession } from '@/hooks/use-session'
import { getErrorMessage } from '@/lib/api/client'
import { authService } from '@/lib/services/auth'
import { cn } from '@/lib/utils'
import { normalizeIndianPhone, safeNextPath, validateEmail } from '@/lib/validation'
import { AuthHeading, BackendNotice, Divider, GoogleButton } from './auth-parts'

type Method = 'email' | 'phone'

function useOnAuthenticated() {
  const router = useRouter()
  const params = useSearchParams()
  const { refresh } = useSession()
  const next = safeNextPath(params.get('next'))
  return {
    next,
    onAuthenticated: async () => {
      await refresh()
      router.replace(next)
    },
  }
}

function EmailLogin() {
  const { onAuthenticated } = useOnAuthenticated()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<{ email?: string; password?: string; form?: string }>({})
  const [pending, setPending] = useState(false)

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    const emailError = validateEmail(email)
    const passwordError = password ? undefined : 'Enter your password.'
    setErrors({ email: emailError, password: passwordError })
    if (emailError || passwordError) return

    setPending(true)
    try {
      await authService.login({ email: email.trim(), password })
      await onAuthenticated()
    } catch (error) {
      setErrors({ form: getErrorMessage(error) })
    } finally {
      setPending(false)
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      {errors.form && <FormAlert>{errors.form}</FormAlert>}
      <FormField
        label="Email"
        type="email"
        autoComplete="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        error={errors.email}
      />
      <div className="flex flex-col gap-1">
        <FormField
          label="Password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={errors.password}
        />
        <Link href="/forgot-password" className="self-end text-sm font-medium text-primary hover:underline">
          Forgot password?
        </Link>
      </div>
      <Button type="submit" className="h-11 text-base" disabled={pending}>
        {pending && <Loader2 className="animate-spin" aria-hidden="true" />}
        Sign in
      </Button>
    </form>
  )
}

function PhoneLogin() {
  const { onAuthenticated } = useOnAuthenticated()
  const [phone, setPhone] = useState('')
  const [otp, setOtp] = useState('')
  const [requestId, setRequestId] = useState<string>()
  const [error, setError] = useState<string>()
  const [info, setInfo] = useState<string>()
  const [pending, setPending] = useState(false)

  async function requestCode(e?: React.FormEvent) {
    e?.preventDefault()
    const normalized = normalizeIndianPhone(phone)
    if (!normalized) return setError('Enter a valid 10-digit Indian mobile number.')
    setError(undefined)
    setPending(true)
    try {
      const res = await authService.requestOtp(normalized)
      setRequestId(res.request_id)
      setInfo(`We sent a 6-digit code to ${normalized}. It expires in ${Math.round(res.expires_in_seconds / 60)} minutes.`)
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setPending(false)
    }
  }

  async function verify(e: React.FormEvent) {
    e.preventDefault()
    const normalized = normalizeIndianPhone(phone)
    if (!normalized || !requestId) return
    if (!/^\d{6}$/.test(otp)) return setError('Enter the 6-digit code.')
    setError(undefined)
    setPending(true)
    try {
      await authService.verifyOtp({ phone: normalized, otp, request_id: requestId })
      await onAuthenticated()
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setPending(false)
    }
  }

  if (!requestId) {
    return (
      <form onSubmit={requestCode} noValidate className="flex flex-col gap-4">
        {error && <FormAlert>{error}</FormAlert>}
        <FormField
          label="Mobile number"
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          placeholder="98765 43210"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          hint="We will send a one-time code by SMS."
        />
        <Button type="submit" className="h-11 text-base" disabled={pending}>
          {pending && <Loader2 className="animate-spin" aria-hidden="true" />}
          Send code
        </Button>
      </form>
    )
  }

  return (
    <form onSubmit={verify} noValidate className="flex flex-col gap-4">
      {info && <FormAlert tone="success">{info}</FormAlert>}
      {error && <FormAlert>{error}</FormAlert>}
      <FormField
        label="6-digit code"
        inputMode="numeric"
        autoComplete="one-time-code"
        maxLength={6}
        value={otp}
        onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
        className="font-mono tracking-[0.5em]"
      />
      <Button type="submit" className="h-11 text-base" disabled={pending}>
        {pending && <Loader2 className="animate-spin" aria-hidden="true" />}
        Verify and sign in
      </Button>
      <div className="flex justify-between text-sm">
        <button type="button" className="font-medium text-primary hover:underline" onClick={() => setRequestId(undefined)}>
          Change number
        </button>
        <button type="button" className="font-medium text-primary hover:underline" onClick={() => requestCode()} disabled={pending}>
          Resend code
        </button>
      </div>
    </form>
  )
}

export function LoginForm() {
  const [method, setMethod] = useState<Method>('email')
  const { next } = useOnAuthenticated()

  return (
    <div className="flex flex-col gap-6">
      <AuthHeading title="Welcome back" description="Sign in to see your saved schemes, conversations and documents." />
      <BackendNotice />
      <GoogleButton next={next} />
      <Divider />
      <div role="tablist" aria-label="Sign-in method" className="grid grid-cols-2 gap-1 rounded-xl bg-muted p-1">
        {(
          [
            { id: 'email', label: 'Email', icon: Mail },
            { id: 'phone', label: 'Phone OTP', icon: Smartphone },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={method === tab.id}
            onClick={() => setMethod(tab.id)}
            className={cn(
              'flex items-center justify-center gap-2 rounded-lg py-2 text-sm font-medium transition-colors',
              method === tab.id ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground',
            )}
          >
            <tab.icon className="size-4" aria-hidden="true" />
            {tab.label}
          </button>
        ))}
      </div>
      <div role="tabpanel">{method === 'email' ? <EmailLogin /> : <PhoneLogin />}</div>
      <p className="text-center text-sm text-muted-foreground">
        New to NyayaSakhi?{' '}
        <Link href={`/register?next=${encodeURIComponent(next)}`} className="font-medium text-primary hover:underline">
          Create an account
        </Link>
      </p>
    </div>
  )
}
