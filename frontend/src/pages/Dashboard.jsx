import { useState, useEffect } from 'react'
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import Navbar from '../components/Navbar'
import { api, auth } from '../api/client'

const COLORS = ['#22c55e','#4ade80','#86efac','#f59e0b','#3b82f6','#8b5cf6']

const StatCard = ({ title, value, sub, icon, color='var(--accent)' }) => (
  <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 14, padding: 22 }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
      <span style={{ fontSize: 20 }}>{icon}</span>
      <span style={{ fontSize: 13, color: 'var(--text-muted)', fontWeight: 500 }}>{title}</span>
    </div>
    <div className="font-display" style={{ fontSize: 36, fontWeight: 800, color, lineHeight: 1 }}>{value}</div>
    {sub && <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 6 }}>{sub}</div>}
  </div>
)

const Tip = ({ active, payload }) => {
  if (!active || !payload?.length) return null
  return (
    <div style={{ background: 'var(--bg-card2)', border: '1px solid var(--border-strong)', borderRadius: 8, padding: '10px 14px', fontSize: 13, color: 'var(--text)' }}>
      <div style={{ fontWeight: 600 }}>{payload[0].name}</div>
      <div style={{ color: 'var(--accent)' }}>{payload[0].value}</div>
    </div>
  )
}

export default function Dashboard() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const user = auth.getUser()

  useEffect(() => {
    api.getAnalytics(user.id).then(r => setData(r.data)).catch(()=>{}).finally(()=>setLoading(false))
  }, [])

  if (loading) return <div style={{ minHeight: '100vh', background: 'var(--bg)' }}><Navbar /><div style={{ textAlign: 'center', padding: '100px 0', color: 'var(--text-muted)' }}>Loading analytics...</div></div>

  const noData = !data || data.total_interactions === 0

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <Navbar />
      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '32px 24px' }}>
        <div style={{ marginBottom: 32 }}>
          <h1 className="font-display" style={{ fontSize: 32, fontWeight: 800, marginBottom: 6 }}>Recommendation <span className="gradient-text">Analytics</span></h1>
          <p style={{ color: 'var(--text-muted)', fontSize: 15 }}>How NexReco is personalizing the experience for {user?.name?.split(' ')[0]}</p>
        </div>

        {noData ? (
          <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 16, padding: 40, textAlign: 'center' }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>📊</div>
            <h3 className="font-display" style={{ fontSize: 20, fontWeight: 700, marginBottom: 8 }}>No interaction data yet</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>Go to the Feed page and click "Order Now" on a few vendors to see your analytics here.</p>
          </div>
        ) : (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(190px, 1fr))', gap: 16, marginBottom: 28 }}>
              <StatCard title="Total Interactions" value={data.total_interactions} sub="clicks, views, purchases" icon="⚡" />
              <StatCard title="Total Purchases" value={data.total_purchases} sub="confirmed orders" icon="🛒" color="#4ade80" />
              <StatCard title="Vendors Explored" value={data.vendors_explored} sub="unique vendors" icon="🗺️" color="#f59e0b" />
              <StatCard title="Avg Match Score" value={`${data.avg_recommendation_score}%`} sub="recommendation quality" icon="🎯" color="#3b82f6" />
              <StatCard title="Accuracy" value={`${data.recommendation_accuracy}%`} sub="high-score purchases" icon="✅" color="#8b5cf6" />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 24 }}>
              <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 16, padding: 24 }}>
                <h3 className="font-display" style={{ fontSize: 16, fontWeight: 700, marginBottom: 20 }}>Category Preferences</h3>
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie data={data.category_data} cx="50%" cy="50%" innerRadius={55} outerRadius={90} paddingAngle={3} dataKey="value" nameKey="name">
                      {data.category_data.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Tooltip content={<Tip />} />
                    <Legend formatter={v => <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>{v}</span>} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 16, padding: 24 }}>
                <h3 className="font-display" style={{ fontSize: 16, fontWeight: 700, marginBottom: 20 }}>Top Categories</h3>
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={data.top_categories} barCategoryGap="30%">
                    <XAxis dataKey="category" tick={{ fill: 'var(--text-muted)', fontSize: 12 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip content={<Tip />} cursor={{ fill: 'rgba(34,197,94,0.05)' }} />
                    <Bar dataKey="count" fill="var(--accent)" radius={[6,6,0,0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {data.top_categories?.length > 0 && (
              <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 16, padding: 24, marginBottom: 24 }}>
                <h3 className="font-display" style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Preference Breakdown</h3>
                {data.top_categories.map((cat, i) => {
                  const pct = Math.round((cat.count / data.top_categories[0].count) * 100)
                  return (
                    <div key={cat.category} style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 12 }}>
                      <span style={{ fontSize: 20, width: 28 }}>{cat.emoji}</span>
                      <span style={{ width: 90, fontSize: 13, color: 'var(--text)', fontWeight: 500, textTransform: 'capitalize' }}>{cat.category}</span>
                      <div style={{ flex: 1, height: 8, background: 'var(--bg)', borderRadius: 4, overflow: 'hidden', border: '1px solid var(--border)' }}>
                        <div style={{ height: '100%', width: `${pct}%`, background: `linear-gradient(90deg, ${COLORS[i % COLORS.length]}88, ${COLORS[i % COLORS.length]})`, borderRadius: 4, transition: 'width 0.8s ease-out' }} />
                      </div>
                      <span className="font-mono" style={{ fontSize: 13, color: COLORS[i % COLORS.length], width: 30, textAlign: 'right' }}>{cat.count}</span>
                    </div>
                  )
                })}
              </div>
            )}
          </>
        )}

        <div style={{ padding: '20px 24px', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 16 }}>
          <h3 className="font-display" style={{ fontSize: 16, fontWeight: 700, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>🧠 NexReco Scoring Model</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 10 }}>
            {[{l:'Category History',w:'30%',i:'📋'},{l:'Location Proximity',w:'25%',i:'📍'},{l:'Time Context',w:'20%',i:'🕐'},{l:'Vendor Rating',w:'15%',i:'⭐'},{l:'Similar Users',w:'10%',i:'👥'}].map(s => (
              <div key={s.l} style={{ background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 10, padding: 14, textAlign: 'center' }}>
                <div style={{ fontSize: 22, marginBottom: 6 }}>{s.i}</div>
                <div className="font-mono" style={{ fontSize: 20, fontWeight: 700, color: 'var(--accent)' }}>{s.w}</div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>{s.l}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
