import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import useAuthStore from '../store/authStore'
import toast from 'react-hot-toast'

export default function LoginPage() {
  const [tab, setTab] = useState('login')
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'member' })
  const { login, signup, loading, error, clearError } = useAuthStore()
  const navigate = useNavigate()

  const handle = (k) => (e) => {
    clearError()
    setForm(f => ({ ...f, [k]: e.target.value }))
  }

  const submit = async (e) => {
    e.preventDefault()
    try {
      if (tab === 'login') await login(form.email, form.password)
      else await signup(form.name, form.email, form.password, form.role)
      navigate('/dashboard')
    } catch (err) {
      toast.error(err.message)
    }
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-[var(--bg)] text-[var(--text)] flex items-center justify-center p-4">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,var(--glow-1),transparent_36%),radial-gradient(circle_at_bottom_right,var(--glow-2),transparent_34%)]" />
      <div className="pointer-events-none absolute inset-0 opacity-30 bg-[linear-gradient(rgba(255,255,255,0.025)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.025)_1px,transparent_1px)] bg-[size:48px_48px]" />
      <div className="relative w-full max-w-sm">
        <div className="flex items-center gap-2.5 mb-8 justify-center">
          <div className="w-16 h-16 rounded-3xl overflow-hidden border border-white/10 bg-white/90 shadow-lg shadow-black/20">
            <img src="/logo.png" alt="TaskFlow logo" className="h-full w-full object-cover" />
          </div>
          <div>
            <p className="text-sm font-semibold text-[var(--text)]">TaskFlow</p>
            <p className="text-[10px] text-[var(--muted)]">Team Manager</p>
          </div>
        </div>
        <div className="card overflow-hidden">
          <div className="flex border-b border-[var(--border)]">
            {['login','signup'].map(t => (
              <button key={t} onClick={() => setTab(t)} className={"flex-1 py-3 text-sm font-medium transition-colors " + (tab===t ? 'text-[var(--text)] border-b-2 border-[var(--accent)] -mb-px' : 'text-[var(--muted)] hover:text-[var(--text)]')}>
                {t === 'login' ? 'Sign In' : 'Sign Up'}
              </button>
            ))}
          </div>
          <form onSubmit={submit} className="p-6 space-y-4">
            {tab === 'signup' && (
              <div>
                <label className="label">Full Name</label>
                <input className="input" type="text" value={form.name} onChange={handle('name')} placeholder="Alice Smith" required />
              </div>
            )}
            <div>
              <label className="label">Email</label>
              <input className="input" type="email" value={form.email} onChange={handle('email')} placeholder="alice@example.com" required />
            </div>
            <div>
              <label className="label">Password</label>
              <input className="input" type="password" value={form.password} onChange={handle('password')} placeholder="••••••••" required minLength={6} />
            </div>
            {tab === 'signup' && (
              <div>
                <label className="label">Role</label>
                <select className="input" value={form.role} onChange={handle('role')}>
                  <option value="member">Member</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
            )}
            {error && (
              <div className="rounded-lg border border-rose-500/20 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
                {error}
              </div>
            )}
            <button type="submit" disabled={loading} className="btn-primary w-full py-2.5">
              {loading ? 'Please wait…' : tab === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          </form>
        </div>
        <div className="mt-4 card p-4">
          <p className="surface-title mb-2">Demo Credentials</p>
          <p className="text-xs text-[var(--muted)]"><span className="text-[var(--text)]">Admin:</span> alice@example.com / password123</p>
          <p className="text-xs text-[var(--muted)]"><span className="text-[var(--text)]">Member:</span> bob@example.com / password123</p>
        </div>
      </div>
    </div>
  )
}
