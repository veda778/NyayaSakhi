'use client'

import useSWR from 'swr'
import { useState } from 'react'
import { Loader2, Phone, Trash2, UserPlus, Users } from 'lucide-react'
import { toast } from 'sonner'
import { SignInGate } from '@/components/auth/require-auth'
import { initials } from '@/components/auth/user-menu'
import { FormField } from '@/components/shared/form-field'
import { EmptyState, ErrorState, LoadingState } from '@/components/shared/states'
import { Button } from '@/components/ui/button'
import { getErrorMessage } from '@/lib/api/client'
import { emergencyService } from '@/lib/services'
import { normalizeIndianPhone, validateName } from '@/lib/validation'

const MAX_CONTACTS = 5

function AddContactForm({ onAdded, disabled }: { onAdded: () => void; disabled: boolean }) {
  const [form, setForm] = useState({ name: '', phone: '', relationship: '' })
  const [errors, setErrors] = useState<{ name?: string; phone?: string }>({})
  const [pending, setPending] = useState(false)

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    const phone = normalizeIndianPhone(form.phone)
    const next = { name: validateName(form.name), phone: phone ? undefined : 'Enter a valid 10-digit mobile number.' }
    setErrors(next)
    if (next.name || !phone) return
    setPending(true)
    try {
      await emergencyService.addContact({
        name: form.name.trim(),
        phone,
        relationship: form.relationship.trim() || 'Trusted contact',
      })
      setForm({ name: '', phone: '', relationship: '' })
      toast.success('Trusted contact added.')
      onAdded()
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setPending(false)
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-3 rounded-xl bg-muted p-4 sm:grid-cols-[1fr_1fr_1fr_auto] sm:items-end">
      <FormField label="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} error={errors.name} />
      <FormField
        label="Mobile"
        type="tel"
        inputMode="tel"
        value={form.phone}
        onChange={(e) => setForm({ ...form, phone: e.target.value })}
        error={errors.phone}
      />
      <FormField
        label="Relationship"
        placeholder="Sister, friend…"
        value={form.relationship}
        onChange={(e) => setForm({ ...form, relationship: e.target.value })}
      />
      <Button type="submit" className="h-11" disabled={pending || disabled}>
        {pending ? <Loader2 className="animate-spin" aria-hidden="true" /> : <UserPlus aria-hidden="true" />}
        Add
      </Button>
    </form>
  )
}

function ContactsManager() {
  const { data, error, isLoading, mutate } = useSWR('emergency/contacts', emergencyService.listContacts)
  const [removing, setRemoving] = useState<string>()

  async function remove(id: string) {
    setRemoving(id)
    try {
      await emergencyService.removeContact(id)
      await mutate()
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setRemoving(undefined)
    }
  }

  if (isLoading) return <LoadingState />
  if (error) return <ErrorState message={getErrorMessage(error)} onRetry={() => mutate()} />

  const contacts = data ?? []
  return (
    <div className="flex flex-col gap-4">
      {contacts.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No trusted contacts yet"
          description={`Add up to ${MAX_CONTACTS} people who will receive your SOS alert and location.`}
        />
      ) : (
        <ul className="flex flex-col divide-y rounded-xl border">
          {contacts.map((c) => (
            <li key={c.id} className="flex items-center gap-3 px-4 py-3">
              <span className="flex size-10 items-center justify-center rounded-full bg-accent text-sm font-semibold text-accent-foreground">
                {initials(c.name)}
              </span>
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="truncate font-medium">{c.name}</span>
                <span className="text-sm text-muted-foreground">
                  {c.relationship} · {c.phone}
                </span>
              </div>
              <a href={`tel:${c.phone}`} className="rounded-lg p-2 text-primary hover:bg-muted" aria-label={`Call ${c.name}`}>
                <Phone className="size-4" />
              </a>
              <Button
                variant="ghost"
                size="icon-lg"
                onClick={() => remove(c.id)}
                disabled={removing === c.id}
                aria-label={`Remove ${c.name}`}
              >
                {removing === c.id ? <Loader2 className="animate-spin" /> : <Trash2 />}
              </Button>
            </li>
          ))}
        </ul>
      )}
      <AddContactForm onAdded={() => mutate()} disabled={contacts.length >= MAX_CONTACTS} />
    </div>
  )
}

export function TrustedContacts() {
  return (
    <section aria-labelledby="contacts-heading" className="flex flex-col gap-4">
      <h2 id="contacts-heading" className="text-lg font-semibold">
        Trusted contacts
      </h2>
      <SignInGate
        title="Sign in to manage trusted contacts"
        description="Your contacts are stored securely in your account and alerted when you press SOS."
      >
        <ContactsManager />
      </SignInGate>
    </section>
  )
}
