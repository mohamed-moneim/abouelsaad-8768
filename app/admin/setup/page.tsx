import { redirect } from 'next/navigation'
import { AuthForm } from '@/components/admin/auth-form'
import { adminExists } from '@/lib/auth'
import { setup } from '../auth-actions'

export const metadata = { title: 'Create your admin account' }

export default async function SetupPage() {
  if (await adminExists()) redirect('/admin/login')
  const ready = (process.env.ADMIN_SETUP_TOKEN?.length ?? 0) >= 16
  return (
    <main className="adm-card">
      <h1>Create your admin account</h1>
      {ready ? (
        <AuthForm action={setup} submit="Create account" fields={[
          { name: 'token', label: 'Setup code', type: 'password', autoComplete: 'off', hint: 'The ADMIN_SETUP_TOKEN value you set in Vercel.' },
          { name: 'name', label: 'Your name', type: 'text', autoComplete: 'name' },
          { name: 'email', label: 'Email', type: 'email', autoComplete: 'username' },
          { name: 'password', label: 'Password', type: 'password', autoComplete: 'new-password', minLength: 12, hint: 'At least 12 characters.' },
        ]} />
      ) : (
        <p>In your Vercel project, open Settings, then Environment Variables. Add <code>ADMIN_SETUP_TOKEN</code> with a random value of at least 16 characters, redeploy, and reload this page.</p>
      )}
    </main>
  )
}
