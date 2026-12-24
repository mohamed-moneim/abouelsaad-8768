'use client'

import { useState, useTransition } from 'react'
import { sendMessage, type ContactResult } from './actions'

export function ContactForm() {
  const [result, setResult] = useState<ContactResult | null>(null)
  const [pending, startTransition] = useTransition()

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    setResult(null)
    startTransition(async () => {
      const response = await sendMessage(new FormData(form)).catch(() => ({ ok: false, error: 'Your message could not be sent. Check your connection and try again.' }))
      if (response.ok) form.reset()
      setResult(response)
    })
  }

  return (
    <form onSubmit={submit}>
      <label><span>Your name</span><input name="name" autoComplete="name" required minLength={2} maxLength={100} /></label>
      <label><span>Your email</span><input name="email" type="email" autoComplete="email" required maxLength={200} /></label>
      <label><span>Your message</span><textarea name="message" required minLength={10} maxLength={5000} rows={5} dir="auto" /></label>
      <div className="visually-hidden" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <button className="button button-primary" type="submit" disabled={pending}>{pending ? 'Sending...' : 'Send message'}</button>
      {result?.ok && <p className="mono" role="status">Thank you. Your message was sent.</p>}
      {result && !result.ok && <p className="mono form-error" role="alert">{result.error}</p>}
    </form>
  )
}
