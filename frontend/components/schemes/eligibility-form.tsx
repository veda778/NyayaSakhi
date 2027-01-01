'use client'

import { useState } from 'react'
import { Loader2, Search } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { FormField, SelectField } from '@/components/shared/form-field'
import type { EligibilityProfile } from '@/lib/api/types'
import { indianStates, occupations } from '@/lib/constants'

const initialProfile: EligibilityProfile = {
  age: 28,
  gender: 'female',
  state: 'Karnataka',
  annual_income: 120000,
  category: 'general',
  occupation: 'homemaker',
  marital_status: 'married',
  is_pregnant_or_lactating: false,
  has_disability: false,
  is_student: false,
  is_rural: false,
}

const toggles: { key: keyof Pick<EligibilityProfile, 'is_pregnant_or_lactating' | 'has_disability' | 'is_student' | 'is_rural'>; label: string }[] = [
  { key: 'is_pregnant_or_lactating', label: 'Pregnant or breastfeeding' },
  { key: 'is_student', label: 'Currently studying' },
  { key: 'is_rural', label: 'Living in a rural area' },
  { key: 'has_disability', label: 'Person with disability' },
]

export function EligibilityForm({
  onSubmit,
  pending,
}: {
  onSubmit: (profile: EligibilityProfile) => void
  pending: boolean
}) {
  const [profile, setProfile] = useState(initialProfile)
  const [errors, setErrors] = useState<{ age?: string; income?: string }>({})

  function update<K extends keyof EligibilityProfile>(key: K, value: EligibilityProfile[K]) {
    setProfile((p) => ({ ...p, [key]: value }))
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const next = {
      age: profile.age >= 0 && profile.age <= 120 ? undefined : 'Enter an age between 0 and 120.',
      income: profile.annual_income >= 0 ? undefined : 'Income cannot be negative.',
    }
    setErrors(next)
    if (next.age || next.income) return
    onSubmit(profile)
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6 rounded-2xl border bg-card p-5 md:p-6">
      <fieldset className="flex flex-col gap-4">
        <legend className="mb-2 font-semibold">About you</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            label="Age"
            type="number"
            inputMode="numeric"
            min={0}
            max={120}
            value={Number.isNaN(profile.age) ? '' : profile.age}
            onChange={(e) => update('age', e.target.valueAsNumber)}
            error={errors.age}
          />
          <SelectField
            label="Gender"
            value={profile.gender}
            onChange={(e) => update('gender', e.target.value as EligibilityProfile['gender'])}
            options={[
              { value: 'female', label: 'Female' },
              { value: 'male', label: 'Male' },
              { value: 'other', label: 'Other' },
            ]}
          />
          <SelectField
            label="State / UT"
            value={profile.state}
            onChange={(e) => update('state', e.target.value)}
            options={indianStates.map((s) => ({ value: s, label: s }))}
          />
          <SelectField
            label="Marital status"
            value={profile.marital_status}
            onChange={(e) => update('marital_status', e.target.value as EligibilityProfile['marital_status'])}
            options={[
              { value: 'single', label: 'Single' },
              { value: 'married', label: 'Married' },
              { value: 'widowed', label: 'Widowed' },
              { value: 'divorced', label: 'Divorced' },
              { value: 'separated', label: 'Separated' },
            ]}
          />
        </div>
      </fieldset>

      <fieldset className="flex flex-col gap-4">
        <legend className="mb-2 font-semibold">Income and work</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            label="Annual household income (₹)"
            type="number"
            inputMode="numeric"
            min={0}
            step={1000}
            value={Number.isNaN(profile.annual_income) ? '' : profile.annual_income}
            onChange={(e) => update('annual_income', e.target.valueAsNumber)}
            error={errors.income}
          />
          <SelectField
            label="Occupation"
            value={profile.occupation}
            onChange={(e) => update('occupation', e.target.value)}
            options={occupations}
          />
          <SelectField
            label="Social category"
            value={profile.category}
            onChange={(e) => update('category', e.target.value as EligibilityProfile['category'])}
            options={[
              { value: 'general', label: 'General' },
              { value: 'obc', label: 'OBC' },
              { value: 'sc', label: 'SC' },
              { value: 'st', label: 'ST' },
              { value: 'ews', label: 'EWS' },
            ]}
          />
        </div>
      </fieldset>

      <fieldset className="flex flex-col gap-3">
        <legend className="mb-2 font-semibold">Anything else that applies?</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {toggles.map((t) => (
            <div key={t.key} className="flex items-center gap-3 rounded-lg border px-3 py-3">
              <Checkbox
                id={t.key}
                checked={profile[t.key]}
                onCheckedChange={(v) => update(t.key, v === true)}
              />
              <Label htmlFor={t.key} className="flex-1 font-normal">
                {t.label}
              </Label>
            </div>
          ))}
        </div>
      </fieldset>

      <Button type="submit" className="h-11 text-base" disabled={pending}>
        {pending ? <Loader2 className="animate-spin" aria-hidden="true" /> : <Search aria-hidden="true" />}
        {pending ? 'Checking eligibility…' : 'Find my schemes'}
      </Button>
      <p className="text-xs leading-relaxed text-muted-foreground">
        Your answers are used only to check eligibility. Final eligibility is decided by the scheme authority.
      </p>
    </form>
  )
}
