import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { StudentSidebar } from '../../components/Sidebar'
import { getStudentCareers } from '../../api/client'

export default function Careers() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    getStudentCareers().then(r => setData(r.data.data)).catch(e => setError('Failed to load')).finally(() => setLoading(false))
  }, [])

  return (
    <>
      <StudentSidebar />
      <main className="main-content">
        <h2 className="section-title">Explore Careers</h2>
        {loading && <p>Loading...</p>}
        {error && <div className="alert alert-error">{error}</div>}
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '24px', marginTop: '24px' }}>
          {data.map(c => (
            <div key={c.id} className="card" style={{ padding: '24px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                <h3 style={{ margin: 0, fontSize: '18px' }}>{c.name}</h3>
                <span className="badge badge-blue">{c.category}</span>
              </div>
              <p style={{ fontSize: '14px', color: '#4b5563', marginBottom: '16px' }}>{c.description}</p>
              <div style={{ fontSize: '13px', color: '#6b7280', marginBottom: '16px' }}>
                <div style={{ marginBottom: '6px' }}><strong>Salary:</strong> {c.salaryRange}</div>
                <div style={{ marginBottom: '6px' }}><strong>Skills:</strong> {c.requiredSkills}</div>
                <div><strong>Education:</strong> {c.educationRequired}</div>
              </div>
              <Link 
                to={`/student/learning-path/${c.id}`}
                className="btn btn-primary" 
                style={{ width: '100%', display: 'flex', justifyContent: 'center' }}
              >
                View Learning Path
              </Link>
            </div>
          ))}
        </div>
      </main>
    </>
  )
}
