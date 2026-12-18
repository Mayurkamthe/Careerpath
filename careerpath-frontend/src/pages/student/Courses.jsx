import { useState, useEffect } from 'react'
import { StudentSidebar } from '../../components/Sidebar'
import { getStudentCourses } from '../../api/client'

export default function Courses() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    getStudentCourses().then(r => setData(r.data.data)).catch(e => setError('Failed to load')).finally(() => setLoading(false))
  }, [])

  return (
    <>
      <StudentSidebar />
      <main className="main-content">
        <h2 className="section-title">Explore Courses</h2>
        {loading && <p>Loading...</p>}
        {error && <div className="alert alert-error">{error}</div>}
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '24px', marginTop: '24px' }}>
          {data.map(c => (
            <div key={c.id} className="card" style={{ padding: '24px', display: 'flex', flexDirection: 'column' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                <h3 style={{ margin: 0, fontSize: '18px' }}>{c.title}</h3>
                <span className="badge badge-amber">{c.level}</span>
              </div>
              <div style={{ fontSize: '13px', color: '#4b5563', marginBottom: '12px' }}>{c.provider} • {c.category}</div>
              <p style={{ fontSize: '14px', color: '#4b5563', marginBottom: '16px', flex: 1 }}>{c.description}</p>
              
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto' }}>
                <div style={{ fontSize: '13px', fontWeight: 600 }}>{c.duration} | {c.price}</div>
                {c.url && <a href={c.url} target="_blank" rel="noreferrer" className="btn btn-sm btn-ghost">View Course</a>}
              </div>
            </div>
          ))}
        </div>
      </main>
    </>
  )
}
