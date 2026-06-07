import { useState, useEffect } from 'react'
import { api } from '../api/client'
import Navbar from '../components/Navbar'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'

const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#10b981', '#f59e0b']

export default function AdminDashboard() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    api.getAdminAnalytics()
      .then(res => setData(res.data))
      .catch(err => setError(err.response?.data?.detail || 'Failed to load admin analytics'))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <div style={{ textAlign: 'center', padding: '80px', color: 'var(--text-muted)' }}>Loading Admin Dashboard...</div>
  if (error) return <div style={{ color: '#ef4444', padding: '40px', textAlign: 'center' }}>Error: {error}</div>

  const roleData = data && data.active_roles ? Object.keys(data.active_roles).map(key => ({
    name: key,
    value: data.active_roles[key]
  })) : []

  return (
    <div style={{ minHeight: '100vh' }}>
      <Navbar />
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '40px 24px' }}>
        <h1 className="font-display gradient-text fade-in" style={{ fontSize: 32, fontWeight: 800, marginBottom: 32 }}>Platform Overview</h1>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 20, marginBottom: 40 }}>
          <StatCard title="Total Users" value={data.total_users} icon="👥" delay={0.1} />
          <StatCard title="Total Vendors" value={data.total_vendors} icon="🏪" delay={0.2} />
          <StatCard title="Interactions" value={data.total_interactions} icon="⚡" delay={0.3} />
          <StatCard title="Rec Accuracy" value={`${data.recommendation_accuracy}%`} icon="🎯" delay={0.4} />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 24 }}>
          <div className="glass-panel fade-in" style={{ padding: 24, borderRadius: 16, animationDelay: '0.5s' }}>
            <h3 className="font-display" style={{ marginBottom: 20, fontSize: 18 }}>Active Roles</h3>
            <div style={{ height: 250 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={roleData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                    {roleData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 16 }}>
              {roleData.map((r, i) => (
                <div key={r.name} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, textTransform: 'capitalize' }}>
                  <span style={{ width: 10, height: 10, borderRadius: '50%', background: COLORS[i % COLORS.length] }}></span>
                  {r.name} ({r.value})
                </div>
              ))}
            </div>
          </div>
          
          <div className="glass-panel fade-in" style={{ padding: 24, borderRadius: 16, animationDelay: '0.6s' }}>
            <h3 className="font-display" style={{ marginBottom: 20, fontSize: 18 }}>System Health</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ padding: 16, background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.2)', borderRadius: 12 }}>
                <div style={{ fontSize: 14, color: '#10b981', fontWeight: 600, marginBottom: 4 }}>API Status</div>
                <div style={{ fontSize: 24, fontWeight: 700, color: 'var(--text)' }}>Healthy 🚀</div>
              </div>
              <div style={{ padding: 16, background: 'rgba(99, 102, 241, 0.1)', border: '1px solid rgba(99, 102, 241, 0.2)', borderRadius: 12 }}>
                <div style={{ fontSize: 14, color: '#6366f1', fontWeight: 600, marginBottom: 4 }}>Recommendation Engine</div>
                <div style={{ fontSize: 24, fontWeight: 700, color: 'var(--text)' }}>Online ✨</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>Using 5-signal fusion model</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function StatCard({ title, value, icon, delay }) {
  return (
    <div className="glass-panel fade-in" style={{ padding: 24, borderRadius: 16, animationDelay: `${delay}s` }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
        <div style={{ width: 40, height: 40, borderRadius: 10, background: 'var(--accent-dim)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>
          {icon}
        </div>
        <div style={{ fontSize: 14, color: 'var(--text-muted)', fontWeight: 500 }}>{title}</div>
      </div>
      <div className="font-display" style={{ fontSize: 32, fontWeight: 800 }}>{value}</div>
    </div>
  )
}
