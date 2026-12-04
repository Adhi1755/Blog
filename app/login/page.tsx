'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '../context/AuthContext'
import AuthShell from '../components/AuthShell'

export default function LoginPage() {
  const router = useRouter()
  const { user, loading, login } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => { if (!loading && user) router.replace('/dashboard') }, [loading, user, router])

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!email.trim() || !password) return setError('Enter your email and password.')
    setBusy(true); setError('')
    const res = await login(email.trim(), password)
    setBusy(false)
    if (res.error) setError(res.error)
    else router.push('/dashboard')
  }

  return (
    <AuthShell title="Welcome back" subtitle="Log in to read, write and pick up your drafts."
      footer={<>New here? <Link href="/register" style={{ color: 'var(--accent)', fontWeight: 600 }}>Create an account</Link></>}>
      <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }} noValidate>
        <div className="field">
          <label className="label" htmlFor="email">Email</label>
          <input id="email" type="email" autoComplete="email" className="input" value={email} onChange={e => setEmail(e.target.value)} autoFocus />
        </div>
        <div className="field">
          <label className="label" htmlFor="password">Password</label>
          <div style={{ position: 'relative' }}>
            <input id="password" type={show ? 'text' : 'password'} autoComplete="current-password" className="input" style={{ paddingRight: 64 }}
              value={password} onChange={e => setPassword(e.target.value)} />
            <button type="button" className="btn btn-ghost btn-sm" style={{ position: 'absolute', right: 4, top: 4 }} onClick={() => setShow(s => !s)} aria-pressed={show}>
              {show ? 'Hide' : 'Show'}
            </button>
          </div>
        </div>
        {error && <div className="callout" role="alert" style={{ background: 'var(--danger-soft)', borderColor: 'var(--danger)', color: 'var(--danger)' }}>{error}</div>}
        <button className="btn btn-primary btn-lg" disabled={busy}>{busy ? 'Logging in…' : 'Log in'}</button>
        {busy && <p className="hint" style={{ textAlign: 'center' }}>The server can take a few seconds to wake up.</p>}
      </form>
    </AuthShell>
  )
}
