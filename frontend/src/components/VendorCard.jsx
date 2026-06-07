import { useState } from 'react'
import ScoreBar from './ScoreBar'
import { api, auth } from '../api/client'

const catColors = { grocery:'#22c55e', restaurant:'#f59e0b', pharmacy:'#3b82f6', dairy:'#8b5cf6', bakery:'#ec4899', electronics:'#06b6d4', vegetables:'#84cc16', fruits:'#f97316', default:'#6b7280' }

export default function VendorCard({ vendor, index = 0 }) {
  const [ordered, setOrdered] = useState(false)
  const user = auth.getUser()
  const cc = catColors[vendor.category] || catColors.default

  const order = async () => {
    if (!user || ordered) return
    await api.interact(user.id, vendor.id, 'purchase').catch(()=>{})
    setOrdered(true)
  }
  const view = () => api.interact(user?.id, vendor.id, 'click').catch(()=>{})

  return (
    <div className="vendor-card glass-panel fade-in" style={{ borderRadius: 16, padding: 20, animationDelay: `${index * 0.05}s`, position: 'relative', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: `linear-gradient(90deg, ${cc}44, ${cc})`, opacity: vendor.score > 60 ? 1 : 0.5 }} />
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16, marginBottom: 16 }}>
        <div style={{ width: 54, height: 54, borderRadius: 14, background: `${cc}18`, border: `1px solid ${cc}30`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 26, flexShrink: 0 }}>{vendor.image_emoji}</div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <h3 className="font-display" style={{ fontSize: 18, fontWeight: 700, color: 'var(--text)' }}>{vendor.name}</h3>
            {vendor.is_delivery && <span style={{ fontSize: 10, padding: '3px 8px', borderRadius: 20, background: 'rgba(99, 102, 241, 0.15)', border: '1px solid rgba(99, 102, 241, 0.25)', color: '#818cf8', fontWeight: 700, letterSpacing: 0.5 }}>DELIVERY</span>}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 6 }}>
            <span style={{ fontSize: 11, padding: '3px 10px', borderRadius: 20, background: `${cc}15`, color: cc, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5 }}>{vendor.category}</span>
            <span style={{ fontSize: 13, color: 'var(--text-muted)', fontWeight: 500 }}>⭐ {vendor.rating}</span>
            {vendor.distance_km !== undefined && <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>📍 {vendor.distance_km}km</span>}
          </div>
        </div>
      </div>
      <p style={{ fontSize: 14, color: 'var(--text-muted)', lineHeight: 1.6, marginBottom: 16, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{vendor.description}</p>
      {vendor.score !== undefined && <div style={{ marginBottom: 16 }}><ScoreBar score={vendor.score} /></div>}
      {vendor.reason && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 14px', background: 'var(--accent-dim)', borderRadius: 10, border: '1px solid var(--border)', marginBottom: 16 }}>
          <span style={{ fontSize: 14 }}>💡</span>
          <span style={{ fontSize: 13, color: '#a5b4fc', lineHeight: 1.4, fontWeight: 500 }}>{vendor.reason}</span>
        </div>
      )}
      <div style={{ display: 'flex', gap: 10 }}>
        <button onClick={view} style={{ flex: 1, padding: '10px 0', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)', borderRadius: 10, cursor: 'pointer', color: 'var(--text-muted)', fontSize: 14, fontWeight: 500, transition: 'all 0.2s' }} onMouseOver={e => e.target.style.background = 'rgba(255,255,255,0.08)'} onMouseOut={e => e.target.style.background = 'rgba(255,255,255,0.03)'}>View</button>
        <button onClick={order} disabled={ordered} className={ordered ? "" : "btn-primary"} style={ordered ? { flex: 2, padding: '10px 0', background: 'rgba(16, 185, 129, 0.15)', border: '1px solid rgba(16, 185, 129, 0.3)', borderRadius: 10, cursor: 'default', color: '#34d399', fontSize: 14, fontWeight: 700, fontFamily: 'Outfit, sans-serif' } : { flex: 2 }}>
          {ordered ? '✓ Ordered' : 'Order Now'}
        </button>
      </div>
    </div>
  )
}
