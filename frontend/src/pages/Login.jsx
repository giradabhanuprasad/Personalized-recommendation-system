import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api, auth } from '../api/client'

const DEMOS = [
  { email: 'new@demo.com',   password: 'demo123', label: 'New User',        emoji: '👤', desc: 'No history — generic feed' },
  { email: 'bhanu@demo.com', password: 'demo123', label: 'Grocery Shopper', emoji: '🛒', desc: 'Prefers groceries & dairy' },
  { email: 'priya@demo.com', password: 'demo123', label: 'Food Lover',      emoji: '🍽️', desc: 'Prefers restaurants & bakery' },
]

export default function Login() {
  const nav = useNavigate()
  const [email, setEmail] = useState('')
  const [pass, setPass] = useState('')
  const [err, setErr] = useState('')
  const [loading, setLoading] = useState(false)

  const doLogin = async (e, p) => {
    if (e?.preventDefault) e.preventDefault()
    const em = e?.target ? email : e
    const pw = e?.target ? pass : p
    setLoading(true); setErr('')
    try {
      const { data } = await api.login(em, pw)
      auth.save(data.access_token, data.user)
      nav('/')
    } catch (ex) {
      setErr(ex.response?.data?.detail || 'Login failed. Is the backend running?')
    } finally { setLoading(false) }
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24, backgroundImage: 'radial-gradient(ellipse at 50% 0%, rgba(34,197,94,0.06) 0%, transparent 70%)' }}>
      <div style={{ width: '100%', maxWidth: 440 }}>
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <div className="font-display" style={{ fontSize: 42, fontWeight: 800, background: 'linear-gradient(135deg, #22c55e 0%, #4ade80 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', marginBottom: 8 }}>NexReco</div>
          <p style={{ color: 'var(--text-muted)', fontSize: 15 }}>Personalized recommendations for Paranode</p>
        </div>

        <div style={{ marginBottom: 28 }}>
          <p className="font-mono" style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 10 }}>Quick Demo Login</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {DEMOS.map(d => (
              <button key={d.email} onClick={() => doLogin(d.email, d.password)} disabled={loading}
                style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 12, padding: '12px 16px', cursor: 'pointer', textAlign: 'left', display: 'flex', alignItems: 'center', gap: 12, transition: 'all 0.2s', opacity: loading ? 0.5 : 1 }}
                onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--border-strong)'}
                onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}>
                <span style={{ fontSize: 24 }}>{d.emoji}</span>
                <div>
                  <div className="font-display" style={{ fontSize: 15, fontWeight: 700, color: 'var(--text)' }}>{d.label}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 1 }}>{d.desc}</div>
                </div>
                <span style={{ marginLeft: 'auto', fontSize: 18, color: 'var(--accent)', opacity: 0.7 }}>→</span>
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
          <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>or login manually</span>
          <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
        </div>

        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 16, padding: 24 }}>
          <form onSubmit={doLogin}>
            <div style={{ marginBottom: 16 }}>
              <label style={{ fontSize: 13, color: 'var(--text-muted)', display: 'block', marginBottom: 6, fontWeight: 500 }}>Email</label>
              <input className="nx-input" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" required />
            </div>
            <div style={{ marginBottom: 20 }}>
              <label style={{ fontSize: 13, color: 'var(--text-muted)', display: 'block', marginBottom: 6, fontWeight: 500 }}>Password</label>
              <input className="nx-input" type="password" value={pass} onChange={e => setPass(e.target.value)} placeholder="••••••••" required />
            </div>
            {err && <div style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 8, padding: '10px 14px', fontSize: 13, color: '#fca5a5', marginBottom: 16 }}>{err}</div>}
            <button type="submit" className="btn-primary" disabled={loading} style={{ width: '100%', opacity: loading ? 0.7 : 1 }}>{loading ? 'Logging in...' : 'Login →'}</button>
          </form>
        </div>
        <p style={{ textAlign: 'center', marginTop: 20, fontSize: 12, color: 'var(--text-dim)' }}>Team NexReco · Paranode Hackathon</p>
      </div>
    </div>
  )
}
