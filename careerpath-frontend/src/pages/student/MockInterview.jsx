import { useState, useEffect } from 'react'
import { StudentSidebar } from '../../components/Sidebar'
import {
  getInterviewSessions,
  startInterview as startInterviewAPI,
  submitInterviewAnswer,
  completeInterview as completeInterviewAPI,
  uploadInterviewAudio,
  uploadInterviewVideo,
} from '../../api/client'

export default function MockInterview() {
  const [sessions, setSessions] = useState([])
  const [activeSession, setActiveSession] = useState(null)

  // Setup
  const [targetRole, setTargetRole] = useState('Software Engineer')
  const [expLevel, setExpLevel] = useState('Entry Level')
  const [interviewType, setInterviewType] = useState('Technical')

  // Active interview
  const [questions, setQuestions] = useState([])
  const [currentQIndex, setCurrentQIndex] = useState(0)
  const [answers, setAnswers] = useState([])
  const [currentAnswer, setCurrentAnswer] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [processingMedia, setProcessingMedia] = useState('')

  useEffect(() => { fetchSessions() }, [])

  const fetchSessions = async () => {
    try {
      const res = await getInterviewSessions()
      setSessions(res.data.data)
    } catch (err) { console.error(err) }
  }

  const handleStart = async () => {
    try {
      const res = await startInterviewAPI({
        targetRole, experienceLevel: expLevel, interviewType, count: '3',
      })
      const session = res.data.data
      setActiveSession(session)
      setQuestions(JSON.parse(session.questionsJson))
      setAnswers([])
      setCurrentQIndex(0)
    } catch (err) { alert('Failed to start interview') }
  }

  const handleSubmitAnswer = async () => {
    if (!currentAnswer.trim()) return
    try {
      setSubmitting(true)
      const res = await submitInterviewAnswer(activeSession.id, {
        questionIndex: currentQIndex,
        answerText: currentAnswer,
      })
      const session = res.data.data
      setActiveSession(session)
      setAnswers(JSON.parse(session.answersJson))
      setCurrentAnswer('')
      if (currentQIndex < questions.length - 1) {
        setCurrentQIndex(prev => prev + 1)
      } else {
        handleComplete(session.id)
      }
    } catch (err) { alert('Failed to submit answer') }
    finally { setSubmitting(false) }
  }

  const handleComplete = async (sessionId) => {
    try {
      const res = await completeInterviewAPI(sessionId)
      setActiveSession(res.data.data)
      fetchSessions()
    } catch (err) { alert('Failed to complete interview') }
  }

  const handleMediaUpload = async (type) => {
    setProcessingMedia(`Analyzing ${type}...`)
    try {
      const formData = new FormData()
      formData.append(type, new Blob(['dummy'], { type: 'text/plain' }))
      const fn = type === 'audio' ? uploadInterviewAudio : uploadInterviewVideo
      const res = await fn(activeSession.id, formData)
      setActiveSession(res.data.data)
    } catch (err) { alert(`Failed to analyze ${type}`) }
    finally { setProcessingMedia('') }
  }

  // ── Setup View ──
  if (!activeSession) {
    return (
      <>
        <StudentSidebar />
        <main className="main-content">
          <h2 className="section-title">🎙️ AI Mock Interview Studio</h2>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 24, marginTop: 24 }}>
            {/* Start form */}
            <div className="card" style={{ padding: 24, borderTop: '4px solid #4f46e5' }}>
              <h3 style={{ fontWeight: 700, fontSize: 16, marginBottom: 16 }}>Start New Session</h3>

              <label style={{ display: 'block', fontWeight: 600, fontSize: 13, marginBottom: 4 }}>Target Role</label>
              <input type="text" value={targetRole} onChange={e => setTargetRole(e.target.value)}
                style={{ width: '100%', padding: 8, border: '1px solid #d1d5db', borderRadius: 6, marginBottom: 12 }} />

              <label style={{ display: 'block', fontWeight: 600, fontSize: 13, marginBottom: 4 }}>Experience Level</label>
              <select value={expLevel} onChange={e => setExpLevel(e.target.value)}
                style={{ width: '100%', padding: 8, border: '1px solid #d1d5db', borderRadius: 6, marginBottom: 12 }}>
                <option>Internship</option>
                <option>Entry Level</option>
                <option>Mid Level</option>
              </select>

              <label style={{ display: 'block', fontWeight: 600, fontSize: 13, marginBottom: 4 }}>Interview Type</label>
              <select value={interviewType} onChange={e => setInterviewType(e.target.value)}
                style={{ width: '100%', padding: 8, border: '1px solid #d1d5db', borderRadius: 6, marginBottom: 16 }}>
                <option>Technical</option>
                <option>Behavioral</option>
                <option>Leadership</option>
              </select>

              <button onClick={handleStart} className="btn btn-primary" style={{ width: '100%' }}>
                ▶ Start Interview
              </button>
            </div>

            {/* Past sessions */}
            <div className="card" style={{ padding: 24 }}>
              <h3 style={{ fontWeight: 700, fontSize: 16, marginBottom: 16 }}>Past Sessions</h3>
              {sessions.length === 0 && <p style={{ color: '#9ca3af' }}>No mock interviews yet.</p>}
              {sessions.map(s => (
                <div key={s.id}
                  onClick={() => { setActiveSession(s); setQuestions(JSON.parse(s.questionsJson)); setAnswers(JSON.parse(s.answersJson)); setCurrentQIndex(0) }}
                  className="card"
                  style={{ padding: 16, marginBottom: 12, cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                >
                  <div>
                    <strong>{s.targetRole}</strong> <span className="badge badge-blue">{s.interviewType}</span>
                    <div style={{ fontSize: 12, color: '#9ca3af' }}>{new Date(s.startedAt).toLocaleDateString()}</div>
                  </div>
                  {s.completed
                    ? <span className="badge badge-green">Score: {s.overallScore}%</span>
                    : <span className="badge badge-yellow">In Progress</span>}
                </div>
              ))}
            </div>
          </div>
        </main>
      </>
    )
  }

  // ── Active / Completed Session View ──
  return (
    <>
      <StudentSidebar />
      <main className="main-content">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <h2 className="section-title" style={{ margin: 0 }}>Mock Interview: {activeSession.targetRole}</h2>
          <button onClick={() => { setActiveSession(null); fetchSessions() }} className="btn" style={{ background: '#e5e7eb' }}>
            ← Close
          </button>
        </div>

        {/* Completed banner */}
        {activeSession.completed && (
          <div className="card" style={{ padding: 24, marginBottom: 24, background: '#eef2ff', border: '1px solid #c7d2fe' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h3 style={{ fontWeight: 700, fontSize: 18, color: '#312e81' }}>✅ Interview Completed</h3>
                <p style={{ color: '#4338ca' }}>Great job! Review your feedback below.</p>
              </div>
              <div style={{ display: 'flex', gap: 16, textAlign: 'center' }}>
                <div className="card" style={{ padding: '12px 20px', minWidth: 90 }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: '#9ca3af', textTransform: 'uppercase' }}>Content</div>
                  <div style={{ fontSize: 24, fontWeight: 900, color: '#4f46e5' }}>{activeSession.contentScore || 0}%</div>
                </div>
                <div className="card" style={{ padding: '12px 20px', minWidth: 90 }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: '#9ca3af', textTransform: 'uppercase' }}>Speech</div>
                  <div style={{ fontSize: 24, fontWeight: 900, color: '#4f46e5' }}>{activeSession.speechScore ?? 'N/A'}</div>
                </div>
                <div className="card" style={{ padding: '12px 20px', minWidth: 90 }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: '#9ca3af', textTransform: 'uppercase' }}>Non-Verbal</div>
                  <div style={{ fontSize: 24, fontWeight: 900, color: '#4f46e5' }}>{activeSession.nonVerbalScore ?? 'N/A'}</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Active question */}
        {!activeSession.completed && (
          <div className="card" style={{ padding: 24, marginBottom: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, fontWeight: 700, color: '#9ca3af', textTransform: 'uppercase', marginBottom: 16, borderBottom: '1px solid #e5e7eb', paddingBottom: 12 }}>
              <span>Question {currentQIndex + 1} of {questions.length}</span>
              <span style={{ color: '#4f46e5' }}>{activeSession.interviewType}</span>
            </div>
            <h3 style={{ fontSize: 20, fontWeight: 700, color: '#1f2937', marginBottom: 20 }}>
              {questions[currentQIndex]}
            </h3>

            <textarea
              value={currentAnswer}
              onChange={e => setCurrentAnswer(e.target.value)}
              disabled={submitting}
              placeholder="Type your answer here..."
              style={{ width: '100%', height: 150, padding: 16, border: '1px solid #d1d5db', borderRadius: 8, fontSize: 14, background: '#f9fafb', marginBottom: 16, resize: 'vertical' }}
            />

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', gap: 8 }}>
                <button onClick={() => handleMediaUpload('audio')} disabled={!!processingMedia} className="btn" style={{ background: '#f3f4f6', fontSize: 13 }}>
                  🎤 Audio
                </button>
                <button onClick={() => handleMediaUpload('video')} disabled={!!processingMedia} className="btn" style={{ background: '#f3f4f6', fontSize: 13 }}>
                  📹 Video
                </button>
                {processingMedia && <span style={{ fontSize: 13, color: '#9ca3af', paddingTop: 8 }}>{processingMedia}</span>}
              </div>

              <button
                onClick={handleSubmitAnswer}
                disabled={submitting || !currentAnswer.trim()}
                className="btn btn-primary"
              >
                {submitting ? 'Analyzing...' : (currentQIndex === questions.length - 1 ? 'Submit & Finish →' : 'Submit & Next →')}
              </button>
            </div>
          </div>
        )}

        {/* Feedback */}
        {answers.length > 0 && (
          <div>
            <h3 className="section-title">🏆 AI Evaluation Feedback</h3>
            {answers.map((ans, i) => (
              <div key={i} className="card" style={{ marginBottom: 20, overflow: 'hidden' }}>
                <div style={{ background: '#f9fafb', padding: 16, borderBottom: '1px solid #e5e7eb' }}>
                  <strong style={{ color: '#4f46e5' }}>Q:</strong> {questions[ans.questionIndex]}
                </div>
                <div style={{ padding: 16 }}>
                  <div style={{ marginBottom: 12 }}>
                    <div style={{ fontSize: 12, fontWeight: 700, color: '#9ca3af', textTransform: 'uppercase', marginBottom: 4 }}>Your Answer</div>
                    <p style={{ color: '#374151' }}>{ans.answerText}</p>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '120px 1fr', gap: 16, borderTop: '1px solid #e5e7eb', paddingTop: 16 }}>
                    <div style={{ textAlign: 'center', padding: 12, border: '1px solid #e5e7eb', borderRadius: 8 }}>
                      <div style={{ fontSize: 11, fontWeight: 700, color: '#9ca3af', textTransform: 'uppercase' }}>Score</div>
                      <div style={{ fontSize: 28, fontWeight: 900, color: ans.contentScore >= 80 ? '#16a34a' : (ans.contentScore >= 60 ? '#ca8a04' : '#ef4444') }}>
                        {ans.contentScore}
                      </div>
                    </div>
                    <div>
                      <div style={{ marginBottom: 8 }}>
                        <strong style={{ color: '#4f46e5', fontSize: 13 }}>💬 Feedback</strong>
                        <p style={{ fontSize: 14, color: '#374151' }}>{ans.feedback}</p>
                      </div>
                      <div>
                        <strong style={{ color: '#16a34a', fontSize: 13 }}>🧠 Expected Concepts</strong>
                        <p style={{ fontSize: 14, color: '#374151' }}>{ans.expectedConcepts}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </>
  )
}
