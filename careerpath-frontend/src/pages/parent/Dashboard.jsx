import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ParentSidebar } from '../../components/Sidebar'
import { getParentDashboard } from '../../api/client'

export default function Dashboard() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getParentDashboard().then(r => setData(r.data.data)).finally(() => setLoading(false))
  }, [])

  if (loading) return <><ParentSidebar /><main className="main-content">Loading...</main></>

  return (
    <>
      <ParentSidebar />
      <main className="main-content">
        <h2 className="section-title">Welcome, {data?.parent?.fullName}</h2>
        <p className="section-sub" style={{ marginBottom: '32px' }}>Monitor your children's career progress.</p>

        <h3 style={{ fontSize: '18px', marginBottom: '16px' }}>Your Children</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
          {data?.children?.map(s => (
            <div key={s.id} className="card" style={{ padding: '24px', display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div style={{ width: '60px', height: '60px', borderRadius: '50%', background: '#e5e7eb', overflow: 'hidden' }}>
                {s.profilePhoto ? <img src={`/uploads/${s.profilePhoto}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#9ca3af', fontSize: '24px' }}>👤</div>}
              </div>
              <div style={{ flex: 1 }}>
                <h4 style={{ margin: '0 0 4px', fontSize: '18px' }}>{s.user?.fullName}</h4>
                <div style={{ fontSize: '13px', color: '#6b7280', marginBottom: '8px' }}>{s.school} • Class {s.currentClass}</div>
                <Link to={`/parent/student/${s.id}`} className="btn btn-sm btn-ghost">View Progress</Link>
              </div>
            </div>
          ))}
          {data?.children?.length === 0 && <p style={{ color: '#6b7280' }}>No children linked to your account.</p>}
        </div>
      </main>
    </>
  )
}
