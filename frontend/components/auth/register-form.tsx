'use client'

import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useState } from 'react'
import { Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { FormAlert, FormField } from '@/components/shared/form-field'
import { useSession } from '@/hooks/use-session'
import { getErrorMessage } from '@/lib/api/client'
import { useI18n } from '@/lib/i18n/i18n-provider'
import { authService } from '@/lib/services/auth'
import { safeNextPath, validateEmail, validateName, validatePassword } from '@/lib/validation'
import { AuthHeading, BackendNotice, Divider, GoogleButton } from './auth-parts'

type Errors = Partial<Record<'name' | 'email' | 'password' | 'confirm' | 'terms' | 'form', string>>

export function RegisterForm() {
  const router = useRouter()
  const params = useSearchParams()
  const next = safeNextPath(params.get('next'))
  const { refresh } = useSession()
  const { language } = useI18n()
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' })
  const [accepted, setAccepted] = useState(false)
  const [errors, setErrors] = useState<Errors>({})
  const [pending, setPending] = useState(false)

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }))

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    const fieldErrors: Errors = {
      name: validateName(form.name),
      email: validateEmail(form.email),
      password: validatePassword(form.password),
      confirm: form.password === form.confirm ? undefined : 'Passwords do not match.',
      terms: accepted ? undefined : 'Please accept the terms to continue.',
    }
    setErrors(fieldErrors)
    if (Object.values(fieldErrors).some(Boolean)) return

    setPending(true)
    try {
      await authService.register({
        full_name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        preferred_language: language,
      })
      await refresh()
      router.replace(next)
    } catch (error) {
      setErrors({ form: getErrorMessage(error) })
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <AuthHeading title="Create your account" description="Free, private, and available in your language." />
      <BackendNotice />
      <GoogleButton next={next} label="Sign up with Google" />
      <Divider />
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
        {errors.form && <FormAlert>{errors.form}</FormAlert>}
        <FormField label="Full name" autoComplete="name" value={form.name} onChange={set('name')} error={errors.name} />
        <FormField label="Email" type="email" autoComplete="email" value={form.email} onChange={set('email')} error={errors.email} />
        <FormField
          label="Password"
          type="password"
          autoComplete="new-password"
          value={form.password}
          onChange={set('password')}
          error={errors.password}
          hint="At least 8 characters with a letter and a number."
        />
        <FormField
          label="Confirm password"
          type="password"
          autoComplete="new-password"
          value={form.confirm}
          onChange={set('confirm')}
          error={errors.confirm}
        />
        <div className="flex flex-col gap-1">
          <div className="flex items-start gap-3">
            <Checkbox id="terms" checked={accepted} onCheckedChange={(v) => setAccepted(v === true)} className="mt-0.5" />
            <Label htmlFor="terms" className="leading-relaxed font-normal text-muted-foreground">
              I understand NyayaSakhi provides legal information, not legal advice, and agree to the terms and privacy
              policy.
            </Label>
          </div>
          {errors.terms && <p className="text-sm text-destructive">{errors.terms}</p>}
        </div>
        <Button type="submit" className="h-11 text-base" disabled={pending}>
          {pending && <Loader2 className="animate-spin" aria-hidden="true" />}
          Create account
        </Button>
      </form>
      <p className="text-center text-sm text-muted-foreground">
        Already have an account?{' '}
        <Link href="/login" className="font-medium text-primary hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  )
}
