import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { StudentSidebar } from '../../components/Sidebar'
import { getStudentDashboard, generateReport } from '../../api/client'

export default function Dashboard() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [generating, setGenerating] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    loadDashboard()
  }, [])

  const loadDashboard = () => {
    setLoading(true)
    getStudentDashboard()
      .then(r => setData(r.data.data))
      .catch(e => setError('Failed to load dashboard'))
      .finally(() => setLoading(false))
  }

  const handleGenerate = async () => {
    setGenerating(true)
    try {
      await generateReport()
      loadDashboard()
    } catch (err) {
      alert('Failed to generate report')
      setGenerating(false)
    }
  }

  if (loading) return <><StudentSidebar /><main className="main-content">Loading...</main></>
  if (error) return <><StudentSidebar /><main className="main-content"><div className="alert alert-error">{error}</div></main></>
  if (!data) return null

  // API returns a list of Assessment objects; index completed ones by type
  const assessments = Array.isArray(data.assessments)
    ? Object.fromEntries(data.assessments.filter(a => a.completed).map(a => [String(a.assessmentType).toUpperCase(), true]))
    : (data.assessments || {})
  const report = data.report

  return (
    <>
      <StudentSidebar />
      <main className="main-content">
        <h2 className="section-title">Welcome back, {data.student?.user?.fullName || 'Student'}!</h2>
        <p className="section-sub">Here is your career guidance overview.</p>

        {/* Assessment Progress */}
        <h3 className="text-lg font-bold text-slate-900 mb-4">Assessment Progress</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {['APTITUDE', 'INTEREST', 'PERSONALITY'].map(type => {
            const isComplete = assessments[type]
            return (
              <div key={type} className="card flex justify-between items-center">
                <div>
                  <h4 className="font-semibold text-slate-900 mb-2">{type} Test</h4>
                  {isComplete ? (
                    <span className="badge badge-green">Completed</span>
                  ) : (
                    <span className="badge badge-gray">Not Started</span>
                  )}
                </div>
                {!isComplete && (
                  <Link to={`/student/assessment/${type.toLowerCase()}`} className="btn btn-sm btn-primary">Start</Link>
                )}
              </div>
            )
          })}
        </div>

        {/* AI Report Banner */}
        {data.allComplete && !report && (
          <div className="card bg-indigo-600 border-indigo-600 text-white mb-8 !p-8 shadow-lg shadow-indigo-200">
            <h3 className="text-xl font-bold mb-3 text-white">You've completed all assessments! 🎉</h3>
            <p className="text-indigo-100 mb-6">Generate your personalized AI career report now to discover your best career paths.</p>
            <button onClick={handleGenerate} className="btn bg-white text-indigo-600 hover:bg-slate-50 border-none" disabled={generating}>
              {generating ? 'Generating...' : 'Generate AI Report'}
            </button>
          </div>
        )}

        {report && (
          <div className="card border-l-4 border-l-emerald-500 mb-8">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h3 className="text-lg font-bold text-slate-900 mb-1">Your AI Report is Ready</h3>
                <p className="text-slate-500 text-sm">Top Match: <strong className="text-slate-900">{report.topCareerMatch}</strong> ({report.careerMatchPercent}%)</p>
              </div>
              <Link to="/student/report" className="btn btn-primary whitespace-nowrap">View Full Report</Link>
            </div>
          </div>
        )}

        {/* Recommendations */}
        <h3 className="text-lg font-bold text-slate-900 mb-4">Recommended for You</h3>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          <div className="card !p-0 overflow-hidden">
            <div className="flex justify-between items-center p-5 border-b border-slate-100 bg-slate-50/50">
              <h4 className="font-bold text-slate-900">Careers</h4>
              <Link to="/student/careers" className="text-sm font-medium text-indigo-600 hover:text-indigo-700">View All</Link>
            </div>
            <div className="divide-y divide-slate-100">
              {data.careers?.map(c => (
                <div key={c.id} className="p-5 hover:bg-slate-50 transition-colors">
                  <div className="font-semibold text-slate-900 text-sm mb-1">{c.name}</div>
                  <div className="text-sm text-slate-500">{c.category}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="card !p-0 overflow-hidden">
            <div className="flex justify-between items-center p-5 border-b border-slate-100 bg-slate-50/50">
              <h4 className="font-bold text-slate-900">Courses</h4>
              <Link to="/student/courses" className="text-sm font-medium text-indigo-600 hover:text-indigo-700">View All</Link>
            </div>
            <div className="divide-y divide-slate-100">
              {data.courses?.map(c => (
                <div key={c.id} className="p-5 hover:bg-slate-50 transition-colors">
                  <div className="font-semibold text-slate-900 text-sm mb-1">{c.title}</div>
                  <div className="text-sm text-slate-500">{c.provider}</div>
                </div>
              ))}
            </div>
          </div>
          
        </div>
      </main>
    </>
  )
}
