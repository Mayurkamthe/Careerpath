import { useState, useEffect } from 'react'
import { AdminSidebar } from '../../components/Sidebar'
import { getAdminInternships, saveInternship, deleteInternship } from '../../api/client'

export default function Internships() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState({})

  const load = () => getAdminInternships().then(r => setData(r.data.data)).finally(() => setLoading(false))
  useEffect(() => { load() }, [])

  const handleSave = async (e) => {
    e.preventDefault(); await saveInternship(editing); setShowModal(false); load()
  }

  return (
    <>
      <AdminSidebar />
      <main className="main-content">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <h2 className="section-title">Manage Internships</h2>
          <button onClick={() => { setEditing({}); setShowModal(true) }} className="btn btn-primary">Add Internship</button>
        </div>

        <div className="card" style={{ overflow: 'hidden' }}>
          <table className="data-table">
            <thead><tr><th>Title</th><th>Company</th><th>Domain</th><th>Duration</th><th>Actions</th></tr></thead>
            <tbody>
              {data.map(i => (
                <tr key={i.id}>
                  <td>{i.title}</td><td>{i.company}</td><td>{i.domain}</td><td>{i.duration}</td>
                  <td>
                    <button onClick={() => { setEditing(i); setShowModal(true) }} className="btn btn-sm btn-ghost" style={{ marginRight: '8px' }}>Edit</button>
                    <button onClick={async () => { if(confirm('Delete?')){ await deleteInternship(i.id); load() } }} className="btn btn-sm btn-danger">Del</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {showModal && (
          <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.5)', zIndex: 2000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div className="card" style={{ width: '500px', padding: '24px' }}>
              <h3 style={{ margin: '0 0 16px' }}>Internship</h3>
              <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <input className="form-input" placeholder="Title" value={editing.title || ''} onChange={e=>setEditing({...editing, title: e.target.value})} required />
                <input className="form-input" placeholder="Company" value={editing.company || ''} onChange={e=>setEditing({...editing, company: e.target.value})} />
                <input className="form-input" placeholder="Location" value={editing.location || ''} onChange={e=>setEditing({...editing, location: e.target.value})} />
                <input className="form-input" placeholder="Duration" value={editing.duration || ''} onChange={e=>setEditing({...editing, duration: e.target.value})} />
                <input className="form-input" placeholder="Stipend" value={editing.stipend || ''} onChange={e=>setEditing({...editing, stipend: e.target.value})} />
                <textarea className="form-input" placeholder="Description" value={editing.description || ''} onChange={e=>setEditing({...editing, description: e.target.value})} />
                <input className="form-input" placeholder="Required Skills" value={editing.requiredSkills || ''} onChange={e=>setEditing({...editing, requiredSkills: e.target.value})} />
                <input className="form-input" placeholder="Domain" value={editing.domain || ''} onChange={e=>setEditing({...editing, domain: e.target.value})} />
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
