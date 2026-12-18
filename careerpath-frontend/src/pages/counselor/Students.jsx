import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { CounselorSidebar } from '../../components/Sidebar'
import { getCounselorStudents } from '../../api/client'

export default function Students() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getCounselorStudents().then(r => setData(r.data.data)).finally(() => setLoading(false))
  }, [])

  return (
    <>
      <CounselorSidebar />
      <main className="main-content">
        <h2 className="section-title">My Students</h2>
        
        <div className="card" style={{ overflow: 'hidden', marginTop: '24px' }}>
          <table className="data-table">
            <thead><tr><th>Name</th><th>Email</th><th>School</th><th>Class</th><th>Score</th><th>Actions</th></tr></thead>
            <tbody>
              {loading ? <tr><td colSpan="6">Loading...</td></tr> : data.map(s => (
                <tr key={s.id}>
                  <td style={{ fontWeight: 600 }}>{s.user?.fullName}</td>
                  <td>{s.user?.email}</td>
                  <td>{s.school}</td>
                  <td>{s.currentClass}</td>
                  <td>{s.overallPercentage ? s.overallPercentage + '%' : '-'}</td>
                  <td><Link to={`/counselor/student/${s.id}`} className="btn btn-sm btn-ghost">View</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </>
  )
}
