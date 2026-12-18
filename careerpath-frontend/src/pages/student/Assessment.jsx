import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { StudentSidebar } from '../../components/Sidebar'
import { getAssessmentQuestions, submitAssessment } from '../../api/client'

export default function Assessment() {
  const { type } = useParams()
  const navigate = useNavigate()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [answers, setAnswers] = useState({})
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    setLoading(true)
    setError('')
    setData(null)
    getAssessmentQuestions(type)
      .then(r => {
        setData(r.data.data)
        setAnswers({})
      })
      .catch(e => setError('Failed to load assessment'))
      .finally(() => setLoading(false))
  }, [type])

  const handleOptionChange = (questionId, option) => {
    setAnswers(prev => ({ ...prev, [`q_${questionId}`]: option }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      await submitAssessment({ assessmentType: type.toUpperCase(), answers })
      navigate('/student/dashboard')
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit assessment')
      setSubmitting(false)
    }
  }

  return (
    <>
      <StudentSidebar />
      <main className="main-content">
        {loading && <p>Loading...</p>}
        {error && <div className="alert alert-error">{error}</div>}
        
        {data && (
          <div className="card" style={{ padding: '24px' }}>
            <h2 className="section-title">{data.type} Assessment</h2>
            
            {data.existingAssessment?.completed ? (
              <div className="alert alert-success" style={{ marginTop: '20px' }}>
                You have already completed this assessment.
              </div>
            ) : (
              data.questions.length === 0 ? (
              <div className="alert alert-error" style={{ marginTop: '20px' }}>
                No questions are available for this assessment yet. Please contact your administrator.
              </div>
              ) : (
              <form onSubmit={handleSubmit} style={{ marginTop: '20px' }}>
                {data.questions.map((q, idx) => (
                  <div key={q.id} style={{ marginBottom: '24px' }}>
                    <p style={{ fontWeight: 600, marginBottom: '12px' }}>{idx + 1}. {q.questionText}</p>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {['A', 'B', 'C', 'D'].map(opt => {
                        const optionText = q[`option${opt}`]
                        if (!optionText) return null
                        return (
                          <label key={opt} style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                            <input 
                              type="radio" 
                              name={`q_${q.id}`} 
                              value={opt} 
                              required 
                              checked={answers[`q_${q.id}`] === opt}
                              onChange={() => handleOptionChange(q.id, opt)}
                            />
                            <span>{optionText}</span>
                          </label>
                        )
                      })}
                    </div>
                  </div>
                ))}
                
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Submitting...' : 'Submit Assessment'}
                </button>
              </form>
              )
            )}
          </div>
        )}
      </main>
    </>
  )
}
