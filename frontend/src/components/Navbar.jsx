import { Link, useLocation, useNavigate } from 'react-router-dom'
import { auth } from '../api/client'

export default function Navbar() {
  const loc = useLocation()
  const nav = useNavigate()
  const user = auth.getUser()
  const logout = () => { auth.clear(); nav('/login') }
  
  const links = [
    { path: '/', label: 'Feed', icon: '✦' },
    { path: '/search', label: 'Search', icon: '⌕' },
    { path: '/dashboard', label: 'Analytics', icon: '◈' }
  ]
  if (user?.role === 'admin') {
    links.push({ path: '/admin', label: 'Admin', icon: '⚡' })
  }

  return (
    <nav className="glass-panel" style={{ position: 'sticky', top: 0, zIndex: 100, borderBottom: '1px solid var(--border)', background: 'rgba(3, 7, 18, 0.65)' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 64 }}>
        <Link to="/" style={{ textDecoration: 'none' }}>
          <span className="font-display gradient-text" style={{ fontSize: 24, fontWeight: 800, letterSpacing: '-0.5px' }}>NexReco</span>
        </Link>
        <div style={{ display: 'flex', gap: 6 }}>
          {links.map(l => (
            <Link key={l.path} to={l.path} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px', borderRadius: 10, textDecoration: 'none', fontSize: 14, fontWeight: 500, background: loc.pathname === l.path ? 'var(--accent-dim)' : 'transparent', color: loc.pathname === l.path ? '#fff' : 'var(--text-muted)', border: `1px solid ${loc.pathname === l.path ? 'var(--border-strong)' : 'transparent'}`, transition: 'all 0.2s', fontFamily: 'Inter' }}>
              <span style={{ fontSize: 16 }}>{l.icon}</span>{l.label}
            </Link>
          ))}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 14px', background: 'var(--bg-card2)', borderRadius: 12, border: '1px solid var(--border)' }}>
            <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'var(--accent-gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, color: '#fff', boxShadow: '0 2px 8px rgba(99, 102, 241, 0.4)' }}>{user?.name?.[0] || 'U'}</div>
            <span style={{ fontSize: 13, color: 'var(--text)', fontWeight: 500 }}>{user?.name?.split(' ')[0] || 'User'}</span>
            {user?.role && <span style={{ fontSize: 10, padding: '2px 6px', background: 'var(--accent-dim)', color: 'var(--accent)', borderRadius: 6, textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.5px' }}>{user.role}</span>}
          </div>
          <button onClick={logout} style={{ background: 'transparent', border: '1px solid var(--border)', color: 'var(--text-muted)', padding: '8px 16px', borderRadius: 10, cursor: 'pointer', fontSize: 13, transition: 'all 0.2s', fontWeight: 500 }} onMouseOver={e => e.target.style.background = 'rgba(239, 68, 68, 0.1)'} onMouseOut={e => e.target.style.background = 'transparent'}>Exit</button>
        </div>
      </div>
    </nav>
  )
}
