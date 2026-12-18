import { useState, useEffect } from 'react'
import { AdminSidebar } from '../../components/Sidebar'
import { getAdminDashboard } from '../../api/client'

export default function Dashboard() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getAdminDashboard().then(r => setData(r.data.data)).finally(() => setLoading(false))
  }, [])

  if (loading) return <><AdminSidebar /><main className="main-content">Loading...</main></>

  return (
    <>
      <AdminSidebar />
      <main className="main-content">
        <h2 className="section-title">Admin Dashboard</h2>
        <p className="section-sub">System overview and statistics</p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
          <div className="card bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-200/50">
            <h3 className="text-blue-100 font-medium text-sm mb-2">Total Students</h3>
            <div className="text-4xl font-bold text-white">{data?.totalStudents || 0}</div>
          </div>
          <div className="card bg-emerald-600 border-emerald-600 text-white shadow-lg shadow-emerald-200/50">
            <h3 className="text-emerald-100 font-medium text-sm mb-2">Total Parents</h3>
            <div className="text-4xl font-bold text-white">{data?.totalParents || 0}</div>
          </div>
          <div className="card bg-amber-500 border-amber-500 text-white shadow-lg shadow-amber-200/50">
            <h3 className="text-amber-100 font-medium text-sm mb-2">Counselors</h3>
            <div className="text-4xl font-bold text-white">{data?.totalCounselors || 0}</div>
          </div>
          <div className="card bg-violet-600 border-violet-600 text-white shadow-lg shadow-violet-200/50">
            <h3 className="text-violet-100 font-medium text-sm mb-2">Assessments</h3>
            <div className="text-4xl font-bold text-white">{data?.assessmentsCompleted || 0}</div>
          </div>
          <div className="card bg-rose-500 border-rose-500 text-white shadow-lg shadow-rose-200/50">
            <h3 className="text-rose-100 font-medium text-sm mb-2">AI Reports</h3>
            <div className="text-4xl font-bold text-white">{data?.reportsGenerated || 0}</div>
          </div>
        </div>
      </main>
    </>
  )
}
