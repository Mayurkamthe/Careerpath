import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { CounselorSidebar } from '../../components/Sidebar'
import { getCounselorStudentDetail, addCounselorNote } from '../../api/client'

export default function StudentDetail() {
  const { id } = useParams()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [noteText, setNoteText] = useState('')
  const [savingNote, setSavingNote] = useState(false)

  const load = () => {
    getCounselorStudentDetail(id).then(r => setData(r.data.data)).finally(() => setLoading(false))
  }
  useEffect(() => { load() }, [id])

  const handleAddNote = async (e) => {
    e.preventDefault()
    if (!noteText.trim()) return
    setSavingNote(true)
    try {
      await addCounselorNote({ studentId: id, noteText })
      setNoteText('')
      load()
    } finally {
      setSavingNote(false)
    }
  }

  const handleDownload = async () => {
    const token = localStorage.getItem('token')
    try {
      const response = await fetch(`/api/counselor/student/${id}/report`, { headers: { 'Authorization': `Bearer ${token}` } })
      if (!response.ok) throw new Error('Download failed')
      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `student-${id}-report.pdf`
      a.click()
    } catch (err) {
      alert('Failed to download PDF')
    }
  }

  if (loading) return <><CounselorSidebar /><main className="main-content">Loading...</main></>
  if (!data) return <><CounselorSidebar /><main className="main-content">Student not found</main></>

  const s = data.student
  const report = data.report

  return (
    <>
      <CounselorSidebar />
      <main className="main-content">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <h2 className="section-title">{s.user?.fullName}</h2>
            <p className="section-sub">{s.user?.email}</p>
          </div>
          {report && <button onClick={handleDownload} className="btn btn-primary">Download PDF Report</button>}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px', marginTop: '24px' }}>
          <div>
            {/* Academic Info */}
            <div className="card" style={{ padding: '24px', marginBottom: '24px' }}>
              <h3 style={{ margin: '0 0 16px' }}>Profile Information</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', fontSize: '14px' }}>
                <div><strong>School:</strong> {s.school}</div>
                <div><strong>Class:</strong> {s.currentClass}</div>
                <div><strong>Board:</strong> {s.board}</div>
                <div><strong>Percentage:</strong> {s.overallPercentage}%</div>
                <div><strong>Skills:</strong> {s.skills}</div>
                <div><strong>Interests:</strong> {s.interests}</div>
                <div style={{ gridColumn: '1 / -1' }}><strong>Career Goal:</strong> {s.careerGoal}</div>
              </div>
            </div>

            {/* AI Report Summary */}
            <div className="card" style={{ padding: '24px' }}>
              <h3 style={{ margin: '0 0 16px' }}>AI Report Summary</h3>
              {report ? (
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                    <span className="badge badge-green" style={{ fontSize: '14px' }}>{report.careerMatchPercent}% Match</span>
                    <strong style={{ fontSize: '16px' }}>{report.topCareerMatch}</strong>
                  </div>
                  <div style={{ fontSize: '14px' }}>
                    <p><strong>Personality:</strong> {report.personality}</p>
                    <p><strong>Strengths:</strong> {report.strengths}</p>
                    <p><strong>Best Careers:</strong> {report.bestCareers}</p>
                  </div>
                </div>
              ) : (
                <p style={{ color: '#6b7280', margin: 0 }}>No AI report generated yet.</p>
              )}
            </div>
          </div>

          <div>
            {/* Notes */}
            <div className="card" style={{ padding: '24px', height: '100%', display: 'flex', flexDirection: 'column' }}>
              <h3 style={{ margin: '0 0 16px' }}>Counselor Notes</h3>
              
              <div style={{ flex: 1, overflowY: 'auto', marginBottom: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {data.notes?.map(n => (
                  <div key={n.id} style={{ background: '#f3f4f6', padding: '12px', borderRadius: '8px', fontSize: '13px' }}>
                    <p style={{ margin: '0 0 8px' }}>{n.noteText}</p>
                    <small style={{ color: '#9ca3af' }}>{new Date(n.createdAt).toLocaleString()}</small>
                  </div>
                ))}
                {data.notes?.length === 0 && <p style={{ color: '#9ca3af', fontSize: '13px', fontStyle: 'italic' }}>No notes added yet.</p>}
              </div>

              <form onSubmit={handleAddNote} style={{ marginTop: 'auto' }}>
                <textarea 
                  className="form-input" 
                  placeholder="Add a note..." 
                  value={noteText} 
                  onChange={e => setNoteText(e.target.value)}
                  style={{ marginBottom: '12px', minHeight: '80px', resize: 'vertical' }}
                  required
                />
                <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} disabled={savingNote}>
                  {savingNote ? 'Adding...' : 'Add Note'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </main>
    </>
  )
}
