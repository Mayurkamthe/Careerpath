import { useState, useEffect } from 'react'
import { StudentSidebar } from '../../components/Sidebar'
import { getStudentReport, generateReport } from '../../api/client'

export default function Report() {
  const [report, setReport] = useState(null)
  const [loading, setLoading] = useState(true)
  const [generating, setGenerating] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    loadReport()
  }, [])

  const loadReport = () => {
    setLoading(true)
    getStudentReport()
      .then(r => setReport(r.data.data))
      .catch(e => setError('Failed to load report'))
      .finally(() => setLoading(false))
  }

  const handleGenerate = async () => {
    setGenerating(true)
    try {
      await generateReport()
      loadReport()
    } catch (err) {
      setError('Failed to generate report')
      setGenerating(false)
    }
  }

  const handleDownload = async () => {
    const token = localStorage.getItem('token')
    try {
      const response = await fetch('/api/student/report/download', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
      if (!response.ok) throw new Error('Download failed')
      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'career-report.pdf'
      a.click()
    } catch (err) {
      console.error(err)
      setError('Failed to download PDF')
    }
  }

  return (
    <>
      <StudentSidebar />
      <main className="main-content">
        <h2 className="section-title">AI Career Report</h2>
        {error && <div className="alert alert-error" style={{ marginBottom: '20px' }}>{error}</div>}
        
        {loading ? <p>Loading...</p> : report ? (
          <div className="card" style={{ padding: '24px', marginTop: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <div>
                <h3 style={{ fontSize: '20px', margin: '0 0 8px' }}>Your AI Analysis</h3>
                <span className="badge badge-green">Match Score: {report.careerMatchPercent}%</span>
              </div>
              <button onClick={handleDownload} className="btn btn-primary">Download PDF</button>
            </div>

            <div style={{ display: 'grid', gap: '24px' }}>
              <div><strong style={{ display: 'block', marginBottom: '8px' }}>Personality:</strong> <p style={{ margin: 0 }}>{report.personality}</p></div>
              <div><strong style={{ display: 'block', marginBottom: '8px' }}>Top Career Match:</strong> <p style={{ margin: 0 }}>{report.topCareerMatch}</p></div>
              <div><strong style={{ display: 'block', marginBottom: '8px' }}>Strengths:</strong> <p style={{ margin: 0 }}>{report.strengths}</p></div>
              <div><strong style={{ display: 'block', marginBottom: '8px' }}>Weaknesses:</strong> <p style={{ margin: 0 }}>{report.weaknesses}</p></div>
              <div><strong style={{ display: 'block', marginBottom: '8px' }}>Best Careers:</strong> <p style={{ margin: 0 }}>{report.bestCareers}</p></div>
              <div><strong style={{ display: 'block', marginBottom: '8px' }}>Skills To Learn:</strong> <p style={{ margin: 0 }}>{report.skillsToLearn}</p></div>
              <div><strong style={{ display: 'block', marginBottom: '8px' }}>Certifications:</strong> <p style={{ margin: 0 }}>{report.certifications}</p></div>
              <div><strong style={{ display: 'block', marginBottom: '8px' }}>Recommended Courses:</strong> <p style={{ margin: 0 }}>{report.recommendedCourses}</p></div>
              <div><strong style={{ display: 'block', marginBottom: '8px' }}>Recommended Jobs:</strong> <p style={{ margin: 0 }}>{report.recommendedJobs}</p></div>
              <div><strong style={{ display: 'block', marginBottom: '8px' }}>Internships:</strong> <p style={{ margin: 0 }}>{report.internshipSuggestions}</p></div>
              <div><strong style={{ display: 'block', marginBottom: '8px' }}>Career Roadmap:</strong> <p style={{ margin: 0 }}>{report.careerRoadmap}</p></div>
            </div>
          </div>
        ) : (
          <div className="card" style={{ padding: '32px', textAlign: 'center', marginTop: '20px' }}>
            <p style={{ color: '#6b7280', marginBottom: '20px' }}>You haven't generated your AI report yet. Complete your assessments first.</p>
            <button onClick={handleGenerate} className="btn btn-primary" disabled={generating}>
              {generating ? 'Generating...' : 'Generate Report'}
            </button>
          </div>
        )}
      </main>
    </>
  )
}
