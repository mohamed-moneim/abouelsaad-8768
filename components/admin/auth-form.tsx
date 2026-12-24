'use client'

import { useActionState } from 'react'
import type { AuthState } from '@/app/admin/auth-actions'

type Field = { name: string; label: string; type: string; autoComplete: string; hint?: string; minLength?: number }

export function AuthForm({ action, fields, submit }: { action: (state: AuthState, form: FormData) => Promise<AuthState>; fields: Field[]; submit: string }) {
  const [state, formAction, pending] = useActionState(action, {})
  return (
    <form action={formAction} className="adm-stack">
      {fields.map(({ label, hint, ...field }) => (
        <label key={field.name} className="adm-field"><span>{label}</span><input {...field} required />{hint && <small>{hint}</small>}</label>
      ))}
      {state.error && <p className="adm-error" role="alert">{state.error}</p>}
      <button className="adm-btn adm-btn-primary" type="submit" disabled={pending}>{pending ? 'Please wait...' : submit}</button>
    </form>
  )
}
