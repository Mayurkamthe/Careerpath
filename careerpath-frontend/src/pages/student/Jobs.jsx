import { useState, useEffect } from 'react'
import { StudentSidebar } from '../../components/Sidebar'
import { getStudentJobs } from '../../api/client'

export default function Jobs() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    getStudentJobs().then(r => setData(r.data.data)).catch(e => setError('Failed to load')).finally(() => setLoading(false))
  }, [])

  return (
    <>
      <StudentSidebar />
      <main className="main-content">
        <h2 className="section-title">Explore Jobs</h2>
        {loading && <p>Loading...</p>}
        {error && <div className="alert alert-error">{error}</div>}
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '24px', marginTop: '24px' }}>
          {data.map(j => (
            <div key={j.id} className="card" style={{ padding: '24px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                <h3 style={{ margin: 0, fontSize: '18px' }}>{j.title}</h3>
                <span className="badge badge-green">{j.type}</span>
              </div>
              <div style={{ fontSize: '13px', color: '#4b5563', marginBottom: '16px', fontWeight: 600 }}>{j.company} • {j.location}</div>
              <p style={{ fontSize: '14px', color: '#4b5563', marginBottom: '16px' }}>{j.description}</p>
              
              <div style={{ fontSize: '13px', color: '#6b7280' }}>
                <div style={{ marginBottom: '6px' }}><strong>Salary:</strong> {j.salaryRange}</div>
                <div style={{ marginBottom: '6px' }}><strong>Experience:</strong> {j.experience}</div>
                <div><strong>Skills:</strong> {j.requiredSkills}</div>
              </div>
            </div>
          ))}
        </div>
      </main>
    </>
  )
}
