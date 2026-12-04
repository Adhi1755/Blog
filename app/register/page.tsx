'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '../context/AuthContext'
import AuthShell from '../components/AuthShell'

function strength(pw: string): { score: number; label: string } {
  let score = 0
  if (pw.length >= 6) score++
  if (pw.length >= 10) score++
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++
  if (/\d/.test(pw) && /[^A-Za-z0-9]/.test(pw)) score++
  return { score, label: ['Too short', 'Weak', 'Okay', 'Good', 'Strong'][pw ? score : 0] }
}

export default function RegisterPage() {
  const router = useRouter()
  const { user, loading, register } = useAuth()
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [show, setShow] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [serverError, setServerError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => { if (!loading && user) router.replace('/dashboard') }, [loading, user, router])

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm(f => ({ ...f, [k]: e.target.value }))
  const s = strength(form.password)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    const errs: Record<string, string> = {}
    if (!form.name.trim()) errs.name = 'Tell us your name.'
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) errs.email = 'Enter a valid email.'
    if (form.password.length < 6) errs.password = 'Use at least 6 characters.'
    setErrors(errs); setServerError('')
    if (Object.keys(errs).length) return
    setBusy(true)
    const res = await register(form.name.trim(), form.email.trim(), form.password)
    setBusy(false)
    if (res.error) setServerError(res.error)
    else router.push('/dashboard')
  }

  return (
    <AuthShell title="Start writing" subtitle="Create your free account in under a minute."
      footer={<>Already have an account? <Link href="/login" style={{ color: 'var(--accent)', fontWeight: 600 }}>Log in</Link></>}>
      <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }} noValidate>
        <div className="field">
          <label className="label" htmlFor="name">Name</label>
          <input id="name" autoComplete="name" className={`input${errors.name ? ' invalid' : ''}`} value={form.name} onChange={set('name')} autoFocus />
          {errors.name && <span className="error-text" role="alert">{errors.name}</span>}
        </div>
        <div className="field">
          <label className="label" htmlFor="email">Email</label>
          <input id="email" type="email" autoComplete="email" className={`input${errors.email ? ' invalid' : ''}`} value={form.email} onChange={set('email')} />
          {errors.email && <span className="error-text" role="alert">{errors.email}</span>}
        </div>
        <div className="field">
          <label className="label" htmlFor="password">Password</label>
          <div style={{ position: 'relative' }}>
            <input id="password" type={show ? 'text' : 'password'} autoComplete="new-password" className={`input${errors.password ? ' invalid' : ''}`} style={{ paddingRight: 64 }}
              value={form.password} onChange={set('password')} />
            <button type="button" className="btn btn-ghost btn-sm" style={{ position: 'absolute', right: 4, top: 4 }} onClick={() => setShow(v => !v)} aria-pressed={show}>
              {show ? 'Hide' : 'Show'}
            </button>
          </div>
          <div style={{ display: 'flex', gap: 4, marginTop: 4 }} aria-hidden="true">
            {[1, 2, 3, 4].map(i => <span key={i} style={{ flex: 1, height: 4, borderRadius: 2, background: form.password && i <= s.score ? 'var(--accent)' : 'var(--line)' }} />)}
          </div>
          <span className="hint" aria-live="polite">{form.password ? s.label : 'At least 6 characters.'}</span>
          {errors.password && <span className="error-text" role="alert">{errors.password}</span>}
        </div>
        {serverError && <div className="callout" role="alert" style={{ background: 'var(--danger-soft)', borderColor: 'var(--danger)', color: 'var(--danger)' }}>{serverError}</div>}
        <button className="btn btn-primary btn-lg" disabled={busy}>{busy ? 'Creating account…' : 'Create account'}</button>
      </form>
    </AuthShell>
  )
}
