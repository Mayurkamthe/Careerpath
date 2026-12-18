import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getSkillGap, generateSkillGap, updateSkillGapProgress } from '../../api/client'
import { BookOpen, AlertTriangle, CheckCircle, Brain, ArrowLeft } from 'lucide-react'
import { StudentSidebar } from '../../components/Sidebar'

export default function LearningPath() {
  const { careerId } = useParams()
  const navigate = useNavigate()
  const [path, setPath] = useState(null)
  const [loading, setLoading] = useState(true)
  const [generating, setGenerating] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchPath()
  }, [careerId])

  const fetchPath = async () => {
    try {
      setLoading(true)
      const res = await getSkillGap(careerId)
      if (res.data.data) setPath(res.data.data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleGenerate = async () => {
    try {
      setGenerating(true)
      setError('')
      const res = await generateSkillGap(careerId)
      setPath(res.data.data)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to generate learning path')
    } finally {
      setGenerating(false)
    }
  }

  const handleProgress = async (val) => {
    try {
      const res = await updateSkillGapProgress(careerId, val)
      setPath(res.data.data)
    } catch (err) {
      alert('Failed to update progress')
    }
  }

  if (loading) {
    return (
      <>
        <StudentSidebar />
        <main className="main-content"><p>Loading...</p></main>
      </>
    )
  }

  if (!path && !generating) {
    return (
      <>
        <StudentSidebar />
        <main className="main-content">
          <div style={{ maxWidth: 600, margin: '60px auto', textAlign: 'center' }}>
            <Brain className="w-16 h-16 mx-auto text-indigo-500 mb-4" />
            <h2 className="section-title" style={{ justifyContent: 'center' }}>No Learning Path Found</h2>
            <p style={{ color: '#6b7280', marginBottom: 24 }}>
              You haven't generated a personalized learning sequence for this career yet.
            </p>
            <button onClick={handleGenerate} className="btn btn-primary">
              Generate AI Learning Path
            </button>
            {error && <p style={{ color: '#ef4444', marginTop: 12 }}>{error}</p>}
            <br /><br />
            <button onClick={() => navigate('/student/careers')} className="btn" style={{ background: '#e5e7eb' }}>
              ← Back to Careers
            </button>
          </div>
        </main>
      </>
    )
  }

  if (generating) {
    return (
      <>
        <StudentSidebar />
        <main className="main-content">
          <div style={{ maxWidth: 600, margin: '60px auto', textAlign: 'center' }}>
            <div className="animate-spin rounded-full" style={{ width: 48, height: 48, border: '3px solid #e5e7eb', borderTopColor: '#4f46e5', borderRadius: '50%', margin: '0 auto 16px' }}></div>
            <h2 className="section-title" style={{ justifyContent: 'center' }}>Analyzing your profile...</h2>
            <p style={{ color: '#6b7280' }}>Comparing your skills against the career requirements.</p>
          </div>
        </main>
      </>
    )
  }

  let sequence = {}
  try { sequence = JSON.parse(path.learningSequenceJson || '{}') } catch(e) {}

  return (
    <>
      <StudentSidebar />
      <main className="main-content">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
          <button onClick={() => navigate('/student/careers')} className="btn" style={{ background: '#e5e7eb', padding: '6px 12px' }}>
            ← Back
          </button>
          <h2 className="section-title" style={{ margin: 0 }}>Your Learning Path</h2>
        </div>

        {/* Skill Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 20, marginBottom: 32 }}>
          <div className="card" style={{ padding: 20, borderLeft: '4px solid #22c55e' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <CheckCircle style={{ width: 20, height: 20, color: '#22c55e' }} />
              <strong>Strong Skills</strong>
            </div>
            <p style={{ fontSize: 14, color: '#4b5563' }}>{path.strongSkills || 'None identified'}</p>
          </div>
          <div className="card" style={{ padding: 20, borderLeft: '4px solid #eab308' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <AlertTriangle style={{ width: 20, height: 20, color: '#eab308' }} />
              <strong>Weak Skills</strong>
            </div>
            <p style={{ fontSize: 14, color: '#4b5563' }}>{path.weakSkills || 'None identified'}</p>
          </div>
          <div className="card" style={{ padding: 20, borderLeft: '4px solid #ef4444' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <AlertTriangle style={{ width: 20, height: 20, color: '#ef4444' }} />
              <strong>Missing Skills</strong>
            </div>
            <p style={{ fontSize: 14, color: '#4b5563' }}>{path.missingSkills || 'None identified'}</p>
          </div>
        </div>

        {/* Progress */}
        <div className="card" style={{ padding: 24, marginBottom: 32 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <strong style={{ fontSize: 16 }}>Path Progress</strong>
            <span style={{ fontWeight: 700, color: '#4f46e5' }}>{path.progressPercentage}%</span>
          </div>
          <div style={{ width: '100%', background: '#e5e7eb', borderRadius: 9999, height: 16, marginBottom: 12 }}>
            <div style={{ width: `${path.progressPercentage}%`, background: '#4f46e5', borderRadius: 9999, height: 16, transition: 'width 0.3s' }}></div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            {[0, 25, 50, 75, 100].map(val => (
              <button
                key={val}
                onClick={() => handleProgress(val)}
                className="btn"
                style={{
                  padding: '4px 12px', fontSize: 13,
                  background: path.progressPercentage === val ? '#eef2ff' : '#f9fafb',
                  border: `1px solid ${path.progressPercentage === val ? '#4f46e5' : '#d1d5db'}`,
                  color: path.progressPercentage === val ? '#4338ca' : '#374151'
                }}
              >
                {val}%
              </button>
            ))}
          </div>
        </div>

        {/* Recommended Sequence */}
        <h2 className="section-title">
          <BookOpen style={{ width: 22, height: 22, color: '#4f46e5' }} />
          Recommended Learning Sequence
        </h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20, marginTop: 16 }}>
          {(sequence.courses || []).length > 0 && (
            <div className="card" style={{ padding: 24 }}>
              <h3 style={{ fontWeight: 700, fontSize: 16, marginBottom: 12 }}>📚 Recommended Courses</h3>
              <ul style={{ paddingLeft: 20 }}>
                {sequence.courses.map((c, i) => <li key={i} style={{ marginBottom: 6 }}>{c}</li>)}
              </ul>
            </div>
          )}
          {(sequence.certifications || []).length > 0 && (
            <div className="card" style={{ padding: 24 }}>
              <h3 style={{ fontWeight: 700, fontSize: 16, marginBottom: 12 }}>🏅 Relevant Certifications</h3>
              <ul style={{ paddingLeft: 20 }}>
                {sequence.certifications.map((c, i) => <li key={i} style={{ marginBottom: 6 }}>{c}</li>)}
              </ul>
            </div>
          )}
          {(sequence.projects || []).length > 0 && (
            <div className="card" style={{ padding: 24 }}>
              <h3 style={{ fontWeight: 700, fontSize: 16, marginBottom: 12 }}>🛠️ Project Ideas</h3>
              <ul style={{ paddingLeft: 20 }}>
                {sequence.projects.map((p, i) => <li key={i} style={{ marginBottom: 6 }}>{p}</li>)}
              </ul>
            </div>
          )}
        </div>
      </main>
    </>
  )
}
