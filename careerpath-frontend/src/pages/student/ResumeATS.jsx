import { useState, useEffect } from 'react'
import { StudentSidebar } from '../../components/Sidebar'
import { getStudentJobs, downloadResume, analyzeResumeATS, generateCoverLetter } from '../../api/client'

export default function ResumeATS() {
  const [activeTab, setActiveTab] = useState('BUILDER')
  const [jobs, setJobs] = useState([])
  const [resumeFile, setResumeFile] = useState(null)
  const [selectedJob, setSelectedJob] = useState('')
  const [atsResult, setAtsResult] = useState(null)
  const [analyzing, setAnalyzing] = useState(false)
  const [coverLetter, setCoverLetter] = useState('')

  useEffect(() => {
    getStudentJobs()
      .then(r => setJobs(r.data.data))
      .catch(e => console.error(e))
  }, [])

  const handleDownloadResume = async (format) => {
    try {
      const res = await downloadResume(format)
      const url = window.URL.createObjectURL(new Blob([res.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', 'Resume.pdf')
      document.body.appendChild(link)
      link.click()
      link.remove()
    } catch (err) {
      alert('Failed to generate resume')
    }
  }

  const handleATSAnalysis = async () => {
    if (!resumeFile || !selectedJob) return alert('Select a resume PDF and a job')
    const formData = new FormData()
    formData.append('resume', resumeFile)
    formData.append('jobId', selectedJob)
    try {
      setAnalyzing(true)
      const res = await analyzeResumeATS(formData)
      setAtsResult(res.data.data)
    } catch (err) {
      alert('ATS Analysis failed')
    } finally {
      setAnalyzing(false)
    }
  }

  const handleCoverLetter = async () => {
    if (!selectedJob) return alert('Select a job first')
    try {
      setCoverLetter('Generating...')
      const res = await generateCoverLetter(selectedJob)
      setCoverLetter(res.data.data.coverLetter)
    } catch (err) {
      setCoverLetter('Failed to generate cover letter.')
    }
  }

  const tabStyle = (tab) => ({
    padding: '10px 20px',
    fontWeight: 700,
    cursor: 'pointer',
    borderBottom: activeTab === tab ? '3px solid #4f46e5' : '3px solid transparent',
    color: activeTab === tab ? '#4f46e5' : '#6b7280',
    background: 'none',
    border: 'none',
    borderBottomStyle: 'solid',
  })

  return (
    <>
      <StudentSidebar />
      <main className="main-content">
        <h2 className="section-title">Resume & ATS Studio</h2>

        {/* Tabs */}
        <div style={{ display: 'flex', borderBottom: '1px solid #e5e7eb', marginBottom: 24 }}>
          <button style={tabStyle('BUILDER')} onClick={() => setActiveTab('BUILDER')}>📄 Resume Builder</button>
          <button style={tabStyle('ATS')} onClick={() => setActiveTab('ATS')}>🔍 ATS Analyzer & Cover Letter</button>
        </div>

        {activeTab === 'BUILDER' && (
          <div>
            <div className="card" style={{ padding: 24, marginBottom: 24 }}>
              <h3 style={{ fontWeight: 700, fontSize: 18, marginBottom: 8 }}>Generate ATS-Friendly Resume</h3>
              <p style={{ color: '#6b7280', marginBottom: 20 }}>
                Instantly generate a tailored resume PDF based on your profile data. Select a role format below:
              </p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 16 }}>
                {['Software Engineer', 'Data Scientist', 'Product Manager', 'Cybersecurity Analyst', 'General'].map(role => (
                  <button
                    key={role}
                    onClick={() => handleDownloadResume(role)}
                    className="card"
                    style={{ padding: 20, textAlign: 'center', cursor: 'pointer', border: '1px solid #e5e7eb' }}
                  >
                    <div style={{ fontSize: 28, marginBottom: 8 }}>💼</div>
                    <strong>{role}</strong>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'ATS' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
            {/* Left: Upload */}
            <div>
              <div className="card" style={{ padding: 24, marginBottom: 20 }}>
                <h3 style={{ fontWeight: 700, fontSize: 16, marginBottom: 16 }}>📤 Analyze Resume</h3>

                <label style={{ display: 'block', fontWeight: 600, fontSize: 13, marginBottom: 6 }}>Target Job</label>
                <select
                  value={selectedJob}
                  onChange={e => setSelectedJob(e.target.value)}
                  style={{ width: '100%', padding: 8, border: '1px solid #d1d5db', borderRadius: 6, marginBottom: 16 }}
                >
                  <option value="">-- Select a Job --</option>
                  {jobs.map(j => <option key={j.id} value={j.id}>{j.title} at {j.company}</option>)}
                </select>

                <label style={{ display: 'block', fontWeight: 600, fontSize: 13, marginBottom: 6 }}>Upload Resume (PDF)</label>
                <input
                  type="file"
                  accept="application/pdf"
                  onChange={e => setResumeFile(e.target.files[0])}
                  style={{ width: '100%', padding: 8, border: '1px solid #d1d5db', borderRadius: 6, marginBottom: 16, background: '#f9fafb' }}
                />

                <div style={{ display: 'flex', gap: 12 }}>
                  <button onClick={handleATSAnalysis} disabled={analyzing} className="btn btn-primary" style={{ flex: 1 }}>
                    {analyzing ? 'Analyzing...' : 'Run ATS Check'}
                  </button>
                  <button onClick={handleCoverLetter} className="btn" style={{ flex: 1, background: '#16a34a', color: '#fff' }}>
                    ✍️ Cover Letter
                  </button>
                </div>
              </div>

              {/* Cover Letter */}
              {coverLetter && (
                <div className="card" style={{ padding: 24 }}>
                  <h3 style={{ fontWeight: 700, color: '#16a34a', marginBottom: 8 }}>Generated Cover Letter</h3>
                  <textarea
                    readOnly
                    value={coverLetter}
                    style={{ width: '100%', height: 200, padding: 12, border: '1px solid #d1d5db', borderRadius: 6, fontSize: 13, background: '#f9fafb', resize: 'vertical' }}
                  />
                </div>
              )}
            </div>

            {/* Right: ATS Results */}
            <div className="card" style={{ padding: 24 }}>
              <h3 style={{ fontWeight: 700, fontSize: 16, marginBottom: 16 }}>ATS Results</h3>

              {!atsResult && !analyzing && (
                <p style={{ color: '#9ca3af', fontStyle: 'italic' }}>Upload a resume and select a job to see results.</p>
              )}
              {analyzing && (
                <p style={{ color: '#4f46e5', textAlign: 'center', padding: 40 }}>Simulating ATS parsing and AI analysis...</p>
              )}

              {atsResult && !analyzing && (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 16, background: '#f9fafb', borderRadius: 8, border: '1px solid #e5e7eb', marginBottom: 20 }}>
                    <strong>ATS Match Score</strong>
                    <span style={{ fontSize: 32, fontWeight: 900, color: atsResult.atsScore >= 75 ? '#16a34a' : '#ef4444' }}>
                      {atsResult.atsScore}%
                    </span>
                  </div>

                  <div style={{ marginBottom: 16 }}>
                    <h4 style={{ fontWeight: 700, color: '#16a34a', marginBottom: 8 }}>✅ Matched Keywords</h4>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                      {(atsResult.matchedSkills || []).map(s => (
                        <span key={s} style={{ padding: '4px 10px', background: '#dcfce7', color: '#166534', borderRadius: 12, fontSize: 13 }}>{s}</span>
                      ))}
                    </div>
                  </div>

                  <div style={{ marginBottom: 16 }}>
                    <h4 style={{ fontWeight: 700, color: '#ef4444', marginBottom: 8 }}>❌ Missing Keywords</h4>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                      {(atsResult.missingKeywords || []).map(s => (
                        <span key={s} style={{ padding: '4px 10px', background: '#fee2e2', color: '#991b1b', borderRadius: 12, fontSize: 13 }}>{s}</span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h4 style={{ fontWeight: 700, color: '#4f46e5', marginBottom: 8 }}>💡 Improvement Suggestions</h4>
                    <ul style={{ paddingLeft: 20, fontSize: 14, color: '#374151' }}>
                      {(atsResult.improvementSuggestions || []).map((s, i) => <li key={i} style={{ marginBottom: 4 }}>{s}</li>)}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </>
  )
}
