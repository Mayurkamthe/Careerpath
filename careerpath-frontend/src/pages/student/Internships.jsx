import { useState, useEffect } from 'react'
import { StudentSidebar } from '../../components/Sidebar'
import { getStudentInternships } from '../../api/client'

export default function Internships() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    getStudentInternships().then(r => setData(r.data.data)).catch(e => setError('Failed to load')).finally(() => setLoading(false))
  }, [])

  return (
    <>
      <StudentSidebar />
      <main className="main-content">
        <h2 className="section-title">Explore Internships</h2>
        {loading && <p>Loading...</p>}
        {error && <div className="alert alert-error">{error}</div>}
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '24px', marginTop: '24px' }}>
          {data.map(i => (
            <div key={i.id} className="card" style={{ padding: '24px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                <h3 style={{ margin: 0, fontSize: '18px' }}>{i.title}</h3>
                <span className="badge badge-gray">{i.domain}</span>
              </div>
              <div style={{ fontSize: '13px', color: '#4b5563', marginBottom: '16px', fontWeight: 600 }}>{i.company} • {i.location}</div>
              <p style={{ fontSize: '14px', color: '#4b5563', marginBottom: '16px' }}>{i.description}</p>
              
              <div style={{ fontSize: '13px', color: '#6b7280' }}>
                <div style={{ marginBottom: '6px' }}><strong>Duration:</strong> {i.duration}</div>
                <div style={{ marginBottom: '6px' }}><strong>Stipend:</strong> {i.stipend}</div>
                <div><strong>Skills:</strong> {i.requiredSkills}</div>
              </div>
            </div>
          ))}
        </div>
      </main>
    </>
  )
}
