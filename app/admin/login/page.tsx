import { redirect } from 'next/navigation'
import { AuthForm } from '@/components/admin/auth-form'
import { adminExists, getAdmin } from '@/lib/auth'
import { login } from '../auth-actions'

export const metadata = { title: 'Sign in' }

export default async function LoginPage() {
  if (await getAdmin()) redirect('/admin')
  if (!(await adminExists())) redirect('/admin/setup')
  return (
    <main className="adm-card">
      <h1>Sign in</h1>
      <AuthForm action={login} submit="Sign in" fields={[
        { name: 'email', label: 'Email', type: 'email', autoComplete: 'username' },
        { name: 'password', label: 'Password', type: 'password', autoComplete: 'current-password' },
      ]} />
    </main>
  )
}
