import { useState } from 'react'
import Navbar from '../components/Navbar'
import VendorCard from '../components/VendorCard'
import { api, auth } from '../api/client'

const QUICK = ['fresh vegetables','milk','biryani','medicine','bread','fruits','grocery','breakfast']

export default function Search() {
  const [q, setQ] = useState('')
  const [results, setResults] = useState(null)
  const [loading, setLoading] = useState(false)
  const [searched, setSearched] = useState(false)
  const [msg, setMsg] = useState('')
  const user = auth.getUser()

  const doSearch = async (query) => {
    if (!query.trim()) return
    setLoading(true); setSearched(true); setMsg('')
    try {
      const { data } = await api.search(query.trim(), user.id)
      setResults(data.vendors); setMsg(data.message || '')
    } catch { setResults([]) }
    finally { setLoading(false) }
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <Navbar />
      <div style={{ maxWidth: 900, margin: '0 auto', padding: '40px 24px' }}>
        <div style={{ marginBottom: 32 }}>
          <h1 className="font-display" style={{ fontSize: 32, fontWeight: 800, marginBottom: 8 }}>Smart <span className="gradient-text">Search</span></h1>
          <p style={{ color: 'var(--text-muted)', fontSize: 15 }}>Results ranked by your personal preferences — same query, different results per user.</p>
        </div>

        <form onSubmit={e => { e.preventDefault(); doSearch(q) }} style={{ marginBottom: 24 }}>
          <div style={{ display: 'flex', gap: 10 }}>
            <div style={{ flex: 1, position: 'relative' }}>
              <span style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', fontSize: 18 }}>⌕</span>
              <input className="nx-input" style={{ paddingLeft: 44, fontSize: 16 }} value={q} onChange={e => setQ(e.target.value)} placeholder="Search vendors, products, categories..." />
            </div>
            <button type="submit" className="btn-primary" disabled={loading} style={{ minWidth: 100 }}>{loading ? '...' : 'Search'}</button>
          </div>
        </form>

        {!searched && (
          <>
            <div style={{ marginBottom: 12 }}>
              <p style={{ fontSize: 12, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 0.8, fontWeight: 600, marginBottom: 12 }}>Quick Searches</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {QUICK.map(sq => (
                  <button key={sq} onClick={() => { setQ(sq); doSearch(sq) }}
                    style={{ padding: '8px 16px', borderRadius: 20, background: 'var(--bg-card)', border: '1px solid var(--border)', color: 'var(--text-muted)', fontSize: 13, cursor: 'pointer', fontFamily: 'DM Sans' }}
                    onMouseEnter={e => { e.target.style.borderColor='var(--border-strong)'; e.target.style.color='var(--text)' }}
                    onMouseLeave={e => { e.target.style.borderColor='var(--border)'; e.target.style.color='var(--text-muted)' }}>
                    {sq}
                  </button>
                ))}
              </div>
            </div>
            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 14, padding: 24, display: 'flex', gap: 16, alignItems: 'flex-start' }}>
              <span style={{ fontSize: 32 }}>🎯</span>
              <div>
                <h3 className="font-display" style={{ fontSize: 17, fontWeight: 700, marginBottom: 6 }}>Personalized Search Ranking</h3>
                <p style={{ fontSize: 14, color: 'var(--text-muted)', lineHeight: 1.7 }}>Unlike regular search, NexReco re-ranks results based on your preferences. A grocery shopper searching "fresh" sees grocery vendors first. A food lover sees restaurants first. Same query — smarter results.</p>
              </div>
            </div>
          </>
        )}

        {loading && <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-muted)' }}>Searching & personalizing results...</div>}

        {searched && !loading && results !== null && (
          <>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
              <span className="font-mono" style={{ fontSize: 13, color: 'var(--accent)', padding: '4px 10px', borderRadius: 6, background: 'var(--accent-dim)', border: '1px solid var(--border-strong)' }}>{results.length} results</span>
              <span style={{ fontSize: 14, color: 'var(--text-muted)' }}>for <strong style={{ color: 'var(--text)' }}>"{q}"</strong> · ranked by your profile</span>
            </div>
            {msg && <div style={{ padding: '10px 16px', background: 'rgba(251,191,36,0.08)', border: '1px solid rgba(251,191,36,0.2)', borderRadius: 8, fontSize: 13, color: '#fcd34d', marginBottom: 20 }}>ℹ️ {msg}</div>}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
              {results.map((v, i) => <VendorCard key={v.id} vendor={v} index={i} />)}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
