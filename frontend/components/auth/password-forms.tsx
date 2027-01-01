'use client'

import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { useState } from 'react'
import { ArrowLeft, Loader2 } from 'lucide-react'
import { Button, buttonVariants } from '@/components/ui/button'
import { FormAlert, FormField } from '@/components/shared/form-field'
import { getErrorMessage } from '@/lib/api/client'
import { authService } from '@/lib/services/auth'
import { validateEmail, validatePassword } from '@/lib/validation'
import { AuthHeading, BackendNotice } from './auth-parts'

function BackToLogin() {
  return (
    <Link href="/login" className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline">
      <ArrowLeft className="size-4" aria-hidden="true" />
      Back to sign in
    </Link>
  )
}

export function ForgotPasswordForm() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState<string>()
  const [sent, setSent] = useState(false)
  const [pending, setPending] = useState(false)

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    const v = validateEmail(email)
    if (v) return setError(v)
    setError(undefined)
    setPending(true)
    try {
      await authService.forgotPassword(email.trim())
      setSent(true)
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <BackToLogin />
      <AuthHeading title="Reset your password" description="Enter the email you used to sign up. We will send a reset link." />
      <BackendNotice />
      {sent ? (
        <FormAlert tone="success">
          If an account exists for <strong>{email}</strong>, a reset link is on its way. Check your inbox and spam folder.
        </FormAlert>
      ) : (
        <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
          <FormField
            label="Email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={error}
          />
          <Button type="submit" className="h-11 text-base" disabled={pending}>
            {pending && <Loader2 className="animate-spin" aria-hidden="true" />}
            Send reset link
          </Button>
        </form>
      )}
    </div>
  )
}

export function ResetPasswordForm() {
  const token = useSearchParams().get('token')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [errors, setErrors] = useState<{ password?: string; confirm?: string; form?: string }>({})
  const [done, setDone] = useState(false)
  const [pending, setPending] = useState(false)

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!token) return
    const next = {
      password: validatePassword(password),
      confirm: password === confirm ? undefined : 'Passwords do not match.',
    }
    setErrors(next)
    if (next.password || next.confirm) return
    setPending(true)
    try {
      await authService.resetPassword({ token, new_password: password })
      setDone(true)
    } catch (err) {
      setErrors({ form: getErrorMessage(err) })
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <BackToLogin />
      <AuthHeading title="Choose a new password" description="Use a password you have not used before." />
      <BackendNotice />
      {!token ? (
        <FormAlert>This reset link is missing or invalid. Request a new link from the forgot password page.</FormAlert>
      ) : done ? (
        <div className="flex flex-col gap-4">
          <FormAlert tone="success">Your password has been updated. You can now sign in.</FormAlert>
          <Link href="/login" className={buttonVariants({ className: 'h-11 text-base' })}>
            Go to sign in
          </Link>
        </div>
      ) : (
        <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
          {errors.form && <FormAlert>{errors.form}</FormAlert>}
          <FormField
            label="New password"
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={errors.password}
            hint="At least 8 characters with a letter and a number."
          />
          <FormField
            label="Confirm new password"
            type="password"
            autoComplete="new-password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            error={errors.confirm}
          />
          <Button type="submit" className="h-11 text-base" disabled={pending}>
            {pending && <Loader2 className="animate-spin" aria-hidden="true" />}
            Update password
          </Button>
        </form>
      )}
    </div>
  )
}
