import { useState, useEffect } from 'react'
import { AdminSidebar } from '../../components/Sidebar'
import { getAdminJobs, saveJob, deleteJob } from '../../api/client'

export default function Jobs() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState({})

  const load = () => getAdminJobs().then(r => setData(r.data.data)).finally(() => setLoading(false))
  useEffect(() => { load() }, [])

  const handleSave = async (e) => {
    e.preventDefault(); await saveJob(editing); setShowModal(false); load()
  }

  return (
    <>
      <AdminSidebar />
      <main className="main-content">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <h2 className="section-title">Manage Jobs</h2>
          <button onClick={() => { setEditing({}); setShowModal(true) }} className="btn btn-primary">Add Job</button>
        </div>

        <div className="card" style={{ overflow: 'hidden' }}>
          <table className="data-table">
            <thead><tr><th>Title</th><th>Company</th><th>Location</th><th>Type</th><th>Actions</th></tr></thead>
            <tbody>
              {data.map(j => (
                <tr key={j.id}>
                  <td>{j.title}</td><td>{j.company}</td><td>{j.location}</td><td>{j.type}</td>
                  <td>
                    <button onClick={() => { setEditing(j); setShowModal(true) }} className="btn btn-sm btn-ghost" style={{ marginRight: '8px' }}>Edit</button>
                    <button onClick={async () => { if(confirm('Delete?')){ await deleteJob(j.id); load() } }} className="btn btn-sm btn-danger">Del</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {showModal && (
          <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.5)', zIndex: 2000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div className="card" style={{ width: '500px', padding: '24px' }}>
              <h3 style={{ margin: '0 0 16px' }}>Job</h3>
              <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <input className="form-input" placeholder="Title" value={editing.title || ''} onChange={e=>setEditing({...editing, title: e.target.value})} required />
                <input className="form-input" placeholder="Company" value={editing.company || ''} onChange={e=>setEditing({...editing, company: e.target.value})} />
                <input className="form-input" placeholder="Location" value={editing.location || ''} onChange={e=>setEditing({...editing, location: e.target.value})} />
                <input className="form-input" placeholder="Type (Full-time, Part-time)" value={editing.type || ''} onChange={e=>setEditing({...editing, type: e.target.value})} />
                <textarea className="form-input" placeholder="Description" value={editing.description || ''} onChange={e=>setEditing({...editing, description: e.target.value})} />
                <input className="form-input" placeholder="Salary Range" value={editing.salaryRange || ''} onChange={e=>setEditing({...editing, salaryRange: e.target.value})} />
                <input className="form-input" placeholder="Required Skills" value={editing.requiredSkills || ''} onChange={e=>setEditing({...editing, requiredSkills: e.target.value})} />
                <input className="form-input" placeholder="Experience" value={editing.experience || ''} onChange={e=>setEditing({...editing, experience: e.target.value})} />
                <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '12px' }}>
                  <button type="button" onClick={() => setShowModal(false)} className="btn btn-ghost">Cancel</button>
                  <button type="submit" className="btn btn-primary">Save</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </>
  )
}
