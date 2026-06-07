import { useState, useEffect } from 'react'
import Navbar from '../components/Navbar'
import VendorCard from '../components/VendorCard'
import { api, auth } from '../api/client'

const CATS = ['All','grocery','restaurant','dairy','bakery','pharmacy','vegetables','fruits','electronics']
const GREETINGS = { morning:{text:'Good Morning',icon:'🌅'}, lunch:{text:'Lunchtime',icon:'☀️'}, evening:{text:'Good Evening',icon:'🌆'}, dinner:{text:'Dinner Time',icon:'🌙'}, night:{text:'Good Night',icon:'🌃'} }

export default function Feed() {
  const [feedData, setFeedData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [cat, setCat] = useState('All')
  const [refreshing, setRefreshing] = useState(false)
  const user = auth.getUser()

  const load = async () => {
    try {
      const { data } = await api.getFeed(user.id)
      setFeedData(data)
    } catch { setError('Failed to load feed. Is the backend running on port 8000?') }
    finally { setLoading(false); setRefreshing(false) }
  }

  useEffect(() => { load() }, [])

  const vendors = feedData?.vendors?.filter(v => cat === 'All' || v.category === cat) || []
  const greet = GREETINGS[feedData?.time_context] || GREETINGS.morning
  const top = feedData?.vendors?.[0]

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <Navbar />
      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '32px 24px' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 36, flexWrap: 'wrap', gap: 16 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
              <span style={{ fontSize: 28 }}>{greet.icon}</span>
              <h1 className="font-display" style={{ fontSize: 32, fontWeight: 800 }}>{greet.text}, <span className="gradient-text">{user?.name?.split(' ')[0]}</span></h1>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ fontSize: 14, color: 'var(--text-muted)' }}>📍 {user?.location}</span>
              {feedData && <span className="font-mono" style={{ fontSize: 12, color: 'var(--text)', padding: '4px 10px', borderRadius: 20, background: 'var(--accent-dim)', border: '1px solid var(--border)' }}>{feedData.total} vendors ranked</span>}
            </div>
          </div>
          <button onClick={() => { setRefreshing(true); load() }} disabled={refreshing}
            style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 18px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border)', borderRadius: 12, cursor: 'pointer', color: 'var(--text)', fontSize: 14, fontWeight: 500, backdropFilter: 'blur(8px)', transition: 'all 0.2s' }} onMouseOver={e => e.target.style.background = 'var(--accent-dim)'} onMouseOut={e => e.target.style.background = 'rgba(255,255,255,0.05)'}>
            ↻ {refreshing ? 'Refreshing...' : 'Refresh Feed'}
          </button>
        </div>

        {top && !loading && (
          <div className="glass-panel fade-in" style={{ borderRadius: 20, padding: 24, marginBottom: 32, display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap', borderLeft: '4px solid var(--accent)' }}>
            <div style={{ width: 64, height: 64, borderRadius: 16, background: 'var(--accent-dim)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 32, border: '1px solid var(--border)' }}>{top.image_emoji}</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: 6 }}>✦ Top Pick For You</div>
              <div className="font-display" style={{ fontSize: 24, fontWeight: 800 }}>{top.name}</div>
              <div style={{ fontSize: 14, color: 'var(--text-muted)', marginTop: 4 }}>{top.reason}</div>
            </div>
            <div className="font-mono" style={{ fontSize: 42, fontWeight: 800, color: 'var(--text)', textShadow: '0 0 20px rgba(99,102,241,0.5)' }}>{top.score}%</div>
          </div>
        )}

        <div style={{ display: 'flex', gap: 8, marginBottom: 24, overflowX: 'auto', paddingBottom: 4 }}>
          {CATS.map(c => (
            <button key={c} onClick={() => setCat(c)}
              style={{ padding: '7px 16px', borderRadius: 20, cursor: 'pointer', whiteSpace: 'nowrap', fontSize: 13, fontWeight: 600, fontFamily: 'DM Sans', border: `1px solid ${cat === c ? 'var(--accent)' : 'var(--border)'}`, background: cat === c ? 'var(--accent)' : 'var(--bg-card)', color: cat === c ? '#0a0f0d' : 'var(--text-muted)', transition: 'all 0.2s', textTransform: 'capitalize' }}>
              {c === 'All' ? 'All Vendors' : c}
            </button>
          ))}
        </div>

        {loading && <div style={{ textAlign: 'center', padding: '80px 0', color: 'var(--text-muted)' }}>Building your personalized feed...</div>}
        {error && <div style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 12, padding: '20px 24px', color: '#fca5a5' }}>{error}</div>}
        {!loading && !error && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
            {vendors.map((v, i) => <VendorCard key={v.id} vendor={v} index={i} />)}
          </div>
        )}
        {!loading && (
          <div style={{ marginTop: 40, padding: '16px 20px', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 12, display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ fontSize: 20 }}>🧠</span>
            <p style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.6 }}>
              <strong style={{ color: 'var(--text)' }}>How NexReco works:</strong> Every vendor score is calculated from 4 signals — purchase history (30%), proximity (25%), time context (20%), vendor rating (15%), and collaborative filtering (10%). Click "Order Now" to update your profile and refresh your feed.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
