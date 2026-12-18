import { useState, useEffect } from 'react'
import { AdminSidebar } from '../../components/Sidebar'
import { getAdminReports } from '../../api/client'

export default function Reports() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getAdminReports().then(r => setData(r.data.data.reports || [])).finally(() => setLoading(false))
  }, [])

  return (
    <>
      <AdminSidebar />
      <main className="main-content">
        <h2 className="section-title">AI Generated Reports</h2>
        
        <div className="card" style={{ overflow: 'hidden', marginTop: '24px' }}>
          <table className="data-table">
            <thead><tr><th>ID</th><th>Student</th><th>Top Career Match</th><th>Match %</th><th>Generated At</th></tr></thead>
            <tbody>
              {data.map(r => (
                <tr key={r.id}>
                  <td>{r.id}</td>
                  <td>{r.student?.user?.fullName || `Student #${r.student?.id}`}</td>
                  <td>{r.topCareerMatch}</td>
                  <td><span className="badge badge-green">{r.careerMatchPercent}%</span></td>
                  <td>{new Date(r.generatedAt).toLocaleString()}</td>
                </tr>
              ))}
              {data.length === 0 && !loading && <tr><td colSpan="5" style={{ textAlign: 'center' }}>No reports generated yet.</td></tr>}
            </tbody>
          </table>
        </div>
      </main>
    </>
  )
}
