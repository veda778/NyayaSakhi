'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { Loader2, LogOut, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { initials, useLogout } from '@/components/auth/user-menu'
import { FormAlert, FormField, SelectField } from '@/components/shared/form-field'
import { Button } from '@/components/ui/button'
import { useSession } from '@/hooks/use-session'
import { getErrorMessage } from '@/lib/api/client'
import type { LanguageCode, User } from '@/lib/api/types'
import { indianStates } from '@/lib/constants'
import { languages } from '@/lib/i18n/dictionaries'
import { useI18n } from '@/lib/i18n/i18n-provider'
import { authService } from '@/lib/services/auth'
import { normalizeIndianPhone, validateName, validatePassword } from '@/lib/validation'

function Panel({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-6 border-b py-8 md:grid-cols-[240px_1fr]">
      <div className="flex flex-col gap-1">
        <h2 className="font-semibold">{title}</h2>
        {description && <p className="text-sm leading-relaxed text-muted-foreground">{description}</p>}
      </div>
      <div className="max-w-xl">{children}</div>
    </section>
  )
}

function DetailsForm({ user }: { user: User }) {
  const { refresh } = useSession()
  const { setLanguage } = useI18n()
  const [form, setForm] = useState({
    full_name: user.full_name,
    phone: user.phone ?? '',
    state: user.state ?? '',
    preferred_language: user.preferred_language,
  })
  const [errors, setErrors] = useState<{ name?: string; phone?: string }>({})
  const [pending, setPending] = useState(false)

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    const phone = form.phone ? normalizeIndianPhone(form.phone) : null
    const next = {
      name: validateName(form.full_name),
      phone: form.phone && !phone ? 'Enter a valid 10-digit mobile number.' : undefined,
    }
    setErrors(next)
    if (next.name || next.phone) return
    setPending(true)
    try {
      const updated = await authService.updateProfile({
        full_name: form.full_name.trim(),
        phone,
        state: form.state || null,
        preferred_language: form.preferred_language,
      })
      await refresh(updated, { revalidate: false })
      setLanguage(updated.preferred_language)
      toast.success('Profile updated.')
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setPending(false)
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      <FormField label="Full name" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} error={errors.name} />
      <FormField label="Email" value={user.email ?? ''} disabled hint="Contact support to change your sign-in email." />
      <FormField
        label="Mobile number"
        type="tel"
        value={form.phone}
        onChange={(e) => setForm({ ...form, phone: e.target.value })}
        error={errors.phone}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField
          label="State / UT"
          value={form.state}
          onChange={(e) => setForm({ ...form, state: e.target.value })}
          options={[{ value: '', label: 'Select state' }, ...indianStates.map((s) => ({ value: s, label: s }))]}
        />
        <SelectField
          label="Preferred language"
          value={form.preferred_language}
          onChange={(e) => setForm({ ...form, preferred_language: e.target.value as LanguageCode })}
          options={languages.map((l) => ({ value: l.code, label: `${l.nativeName} (${l.name})` }))}
        />
      </div>
      <Button type="submit" className="h-11 w-fit px-6" disabled={pending}>
        {pending && <Loader2 className="animate-spin" aria-hidden="true" />}
        Save changes
      </Button>
    </form>
  )
}

function PasswordForm() {
  const [form, setForm] = useState({ current: '', next: '' })
  const [error, setError] = useState<string>()
  const [pending, setPending] = useState(false)

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    const v = form.current ? validatePassword(form.next) : 'Enter your current password.'
    if (v) return setError(v)
    setError(undefined)
    setPending(true)
    try {
      await authService.changePassword({ current_password: form.current, new_password: form.next })
      setForm({ current: '', next: '' })
      toast.success('Password changed.')
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setPending(false)
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      {error && <FormAlert>{error}</FormAlert>}
      <FormField label="Current password" type="password" autoComplete="current-password" value={form.current} onChange={(e) => setForm({ ...form, current: e.target.value })} />
      <FormField
        label="New password"
        type="password"
        autoComplete="new-password"
        value={form.next}
        onChange={(e) => setForm({ ...form, next: e.target.value })}
        hint="At least 8 characters with a letter and a number."
      />
      <Button type="submit" variant="outline" className="h-11 w-fit px-6" disabled={pending}>
        {pending && <Loader2 className="animate-spin" aria-hidden="true" />}
        Change password
      </Button>
    </form>
  )
}

function DangerZone() {
  const router = useRouter()
  const { refresh } = useSession()
  const [confirming, setConfirming] = useState(false)
  const [text, setText] = useState('')
  const [pending, setPending] = useState(false)

  async function deleteAccount() {
    setPending(true)
    try {
      await authService.deleteAccount()
      await refresh(null, { revalidate: false })
      toast.success('Your account has been deleted.')
      router.replace('/')
    } catch (err) {
      toast.error(getErrorMessage(err))
      setPending(false)
    }
  }

  if (!confirming) {
    return (
      <Button variant="destructive" className="h-11 w-fit px-4" onClick={() => setConfirming(true)}>
        <Trash2 aria-hidden="true" /> Delete account
      </Button>
    )
  }
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-4">
      <p className="text-sm leading-relaxed">
        This permanently deletes your profile, saved schemes, conversations, documents and trusted contacts. Type{' '}
        <strong>DELETE</strong> to confirm.
      </p>
      <FormField label="Confirmation" value={text} onChange={(e) => setText(e.target.value)} autoComplete="off" />
      <div className="flex gap-2">
        <Button variant="destructive" className="h-10 px-4" disabled={text !== 'DELETE' || pending} onClick={deleteAccount}>
          {pending && <Loader2 className="animate-spin" aria-hidden="true" />}
          Permanently delete
        </Button>
        <Button variant="ghost" className="h-10 px-4" onClick={() => setConfirming(false)}>
          Cancel
        </Button>
      </div>
    </div>
  )
}

export function ProfileSettings() {
  const { user } = useSession()
  const { logout, pending } = useLogout()
  if (!user) return null

  return (
    <div className="flex flex-col">
      <header className="flex flex-col items-start gap-4 border-b pb-8 sm:flex-row sm:items-center">
        <span className="flex size-16 items-center justify-center rounded-full bg-accent text-xl font-semibold text-accent-foreground">
          {initials(user.full_name)}
        </span>
        <div className="flex flex-1 flex-col gap-1">
          <h1 className="font-serif text-3xl font-semibold">{user.full_name}</h1>
          <p className="text-sm text-muted-foreground">
            Signed in with {user.auth_provider === 'google' ? 'Google' : user.auth_provider === 'phone' ? 'phone OTP' : 'email'}{' '}
            · Member since {new Date(user.created_at).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
          </p>
        </div>
        <Button variant="outline" className="h-10 px-4" onClick={logout} disabled={pending}>
          <LogOut aria-hidden="true" /> Sign out
        </Button>
      </header>
      <Panel title="Personal details" description="Used to personalise scheme recommendations and answers.">
        <DetailsForm user={user} />
      </Panel>
      {user.auth_provider === 'password' && (
        <Panel title="Password" description="Change the password you use to sign in.">
          <PasswordForm />
        </Panel>
      )}
      <Panel title="Delete account" description="Remove your account and all associated data.">
        <DangerZone />
      </Panel>
    </div>
  )
}
