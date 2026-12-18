import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { ParentSidebar } from '../../components/Sidebar'
import { getParentStudentProgress } from '../../api/client'

export default function StudentProgress() {
  const { id } = useParams()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getParentStudentProgress(id).then(r => setData(r.data.data)).finally(() => setLoading(false))
  }, [id])

  const handleDownload = async () => {
    const token = localStorage.getItem('token')
    try {
      const response = await fetch(`/api/parent/student/${id}/report`, { headers: { 'Authorization': `Bearer ${token}` } })
      if (!response.ok) throw new Error('Download failed')
      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `career-report.pdf`
      a.click()
    } catch (err) {
      alert('Failed to download PDF')
    }
  }

  if (loading) return <><ParentSidebar /><main className="main-content">Loading...</main></>
  if (!data) return <><ParentSidebar /><main className="main-content">Student not found</main></>

  const s = data.student
  const report = data.report
  const assessments = data.assessments || {}

  return (
    <>
      <ParentSidebar />
      <main className="main-content">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
          <div>
            <h2 className="section-title">{s.user?.fullName}'s Progress</h2>
            <p className="section-sub">{s.school} • Class {s.currentClass}</p>
          </div>
          {report && <button onClick={handleDownload} className="btn btn-primary">Download PDF Report</button>}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
          {/* Assessments */}
          <div className="card" style={{ padding: '24px' }}>
            <h3 style={{ margin: '0 0 16px' }}>Assessments</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {['APTITUDE', 'INTEREST', 'PERSONALITY'].map(type => (
                <div key={type} style={{ display: 'flex', justifyContent: 'space-between', padding: '12px', background: '#f9fafb', borderRadius: '8px' }}>
                  <span style={{ fontWeight: 500 }}>{type} Test</span>
                  {assessments[type] ? <span className="badge badge-green">Completed</span> : <span className="badge badge-gray">Not Started</span>}
                </div>
              ))}
            </div>
          </div>

          {/* AI Report Summary */}
          <div className="card" style={{ padding: '24px' }}>
            <h3 style={{ margin: '0 0 16px' }}>AI Career Report</h3>
            {report ? (
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                  <span className="badge badge-green" style={{ fontSize: '14px' }}>{report.careerMatchPercent}% Match</span>
                  <strong style={{ fontSize: '16px' }}>{report.topCareerMatch}</strong>
                </div>
                <div style={{ fontSize: '14px' }}>
                  <p><strong>Strengths:</strong> {report.strengths}</p>
                  <p><strong>Best Careers:</strong> {report.bestCareers}</p>
                  <p style={{ marginTop: '12px', color: '#6b7280', fontSize: '12px' }}>Generated: {new Date(report.generatedAt).toLocaleDateString()}</p>
                </div>
              </div>
            ) : (
              <p style={{ color: '#6b7280', margin: 0 }}>Report not generated yet.</p>
            )}
          </div>
          
          {/* Notes */}
          <div className="card" style={{ padding: '24px', gridColumn: '1 / -1' }}>
            <h3 style={{ margin: '0 0 16px' }}>Counselor Notes</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {data.notes?.map(n => (
                <div key={n.id} style={{ background: '#f3f4f6', padding: '12px', borderRadius: '8px', fontSize: '14px' }}>
                  <p style={{ margin: '0 0 8px' }}>{n.noteText}</p>
                  <small style={{ color: '#9ca3af' }}>{new Date(n.createdAt).toLocaleString()}</small>
                </div>
              ))}
              {data.notes?.length === 0 && <p style={{ color: '#9ca3af', fontSize: '14px', fontStyle: 'italic' }}>No counselor notes available.</p>}
            </div>
          </div>
        </div>
      </main>
    </>
  )
}
