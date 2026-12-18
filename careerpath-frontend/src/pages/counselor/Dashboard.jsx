import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { CounselorSidebar } from '../../components/Sidebar'
import { getCounselorDashboard } from '../../api/client'

export default function Dashboard() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getCounselorDashboard().then(r => setData(r.data.data)).finally(() => setLoading(false))
  }, [])

  if (loading) return <><CounselorSidebar /><main className="main-content">Loading...</main></>

  return (
    <>
      <CounselorSidebar />
      <main className="main-content">
        <h2 className="section-title">Welcome back, {data?.counselor?.fullName}!</h2>
        <p className="section-sub" style={{ marginBottom: '32px' }}>Here are the students assigned to you.</p>

        <div className="card" style={{ padding: '24px', background: '#eef2ff', border: '1px solid #c7d2fe', marginBottom: '24px' }}>
          <h3 style={{ margin: '0 0 4px', fontSize: '18px', color: '#3730a3' }}>Total Students</h3>
          <div style={{ fontSize: '32px', fontWeight: 700, color: '#312e81' }}>{data?.totalStudents || 0}</div>
        </div>

        <h3 style={{ fontSize: '18px', marginBottom: '16px' }}>Your Students</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
          {data?.students?.map(s => (
            <div key={s.id} className="card" style={{ padding: '20px', display: 'flex', flexDirection: 'column' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: '#e5e7eb', overflow: 'hidden' }}>
                  {s.profilePhoto ? <img src={`/uploads/${s.profilePhoto}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#9ca3af' }}>👤</div>}
                </div>
                <div>
                  <h4 style={{ margin: '0 0 2px', fontSize: '16px' }}>{s.user?.fullName}</h4>
                  <span className="badge badge-gray">{s.currentClass || 'N/A'}</span>
                </div>
              </div>
              <div style={{ fontSize: '13px', color: '#6b7280', marginBottom: '16px', flex: 1 }}>
                <div><strong>School:</strong> {s.school || 'Not specified'}</div>
                <div><strong>Score:</strong> {s.overallPercentage ? s.overallPercentage + '%' : 'N/A'}</div>
              </div>
              <Link to={`/counselor/student/${s.id}`} className="btn btn-sm btn-ghost" style={{ width: '100%', justifyContent: 'center' }}>View Profile</Link>
            </div>
          ))}
          {data?.students?.length === 0 && <p style={{ color: '#6b7280' }}>No students assigned yet.</p>}
        </div>
      </main>
    </>
  )
}
