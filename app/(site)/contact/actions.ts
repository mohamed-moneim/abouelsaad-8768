'use server'

import nodemailer from 'nodemailer'
import { z } from 'zod'
import { query } from '@/lib/db'
import { underLimit } from '@/lib/rate-limit'
import { site } from '@/lib/site'

const input = z.object({
  name: z.string().trim().min(2, 'Enter your name').max(100).regex(/^[^\r\n]*$/, 'Enter your name on one line'),
  email: z.email('Enter a valid email address').max(200),
  message: z.string().trim().min(10, 'Write at least 10 characters').max(5000, 'Keep your message under 5,000 characters'),
})
export type ContactResult = { ok: boolean; error?: string }

async function notify({ name, email, message }: z.infer<typeof input>) {
  const { SMTP_HOST, SMTP_PORT, SMTP_SECURE, SMTP_USER, SMTP_PASSWORD, SMTP_FROM, CONTACT_TO } = process.env
  if (!SMTP_HOST) return
  const transport = nodemailer.createTransport({
    host: SMTP_HOST, port: Number(SMTP_PORT || 587), secure: SMTP_SECURE === 'true',
    auth: SMTP_USER ? { user: SMTP_USER, pass: SMTP_PASSWORD } : undefined,
    connectionTimeout: 8000, greetingTimeout: 8000, socketTimeout: 10000,
  })
  await transport.sendMail({ from: SMTP_FROM || SMTP_USER, to: CONTACT_TO || site.email, replyTo: { name, address: email }, subject: `Portfolio contact from ${name}`, text: message })
}

export async function sendMessage(form: FormData): Promise<ContactResult> {
  if (form.get('website')) return { ok: true } // hidden field: only bots fill it in
  const parsed = input.safeParse(Object.fromEntries(form))
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message }
  try {
    if (!(await underLimit('contact', 5, 60))) return { ok: false, error: `Too many messages. Please try later or email ${site.email}.` }
    const { name, email, message } = parsed.data
    await query('INSERT INTO contact_messages (name, email, message) VALUES ($1, $2, $3)', [name, email, message])
  } catch (error) {
    console.error('[contact] could not save message', error)
    return { ok: false, error: `Your message could not be sent. Please email ${site.email}.` }
  }
  // The message is already saved, so a mail problem must not look like a failure to the visitor.
  await notify(parsed.data).catch((error) => console.error('[contact] email notification failed', error))
  return { ok: true }
}
