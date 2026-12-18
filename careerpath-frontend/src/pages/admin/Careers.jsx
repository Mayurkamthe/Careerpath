import { useState, useEffect } from 'react'
import { AdminSidebar } from '../../components/Sidebar'
import { getAdminCareers, saveCareer, deleteCareer } from '../../api/client'

export default function Careers() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState({})

  const load = () => getAdminCareers().then(r => setData(r.data.data)).finally(() => setLoading(false))
  useEffect(() => { load() }, [])

  const handleSave = async (e) => {
    e.preventDefault(); await saveCareer(editing); setShowModal(false); load()
  }

  return (
    <>
      <AdminSidebar />
      <main className="main-content">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <h2 className="section-title">Manage Careers</h2>
          <button onClick={() => { setEditing({}); setShowModal(true) }} className="btn btn-primary">Add Career</button>
        </div>

        <div className="card" style={{ overflow: 'hidden' }}>
          <table className="data-table">
            <thead><tr><th>Name</th><th>Category</th><th>Salary Range</th><th>Actions</th></tr></thead>
            <tbody>
              {data.map(c => (
                <tr key={c.id}>
                  <td>{c.name}</td><td>{c.category}</td><td>{c.salaryRange}</td>
                  <td>
                    <button onClick={() => { setEditing(c); setShowModal(true) }} className="btn btn-sm btn-ghost" style={{ marginRight: '8px' }}>Edit</button>
                    <button onClick={async () => { if(confirm('Delete?')){ await deleteCareer(c.id); load() } }} className="btn btn-sm btn-danger">Del</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {showModal && (
          <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.5)', zIndex: 2000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div className="card" style={{ width: '500px', padding: '24px' }}>
              <h3 style={{ margin: '0 0 16px' }}>Career</h3>
              <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <input className="form-input" placeholder="Name" value={editing.name || ''} onChange={e=>setEditing({...editing, name: e.target.value})} required />
                <input className="form-input" placeholder="Category" value={editing.category || ''} onChange={e=>setEditing({...editing, category: e.target.value})} />
                <textarea className="form-input" placeholder="Description" value={editing.description || ''} onChange={e=>setEditing({...editing, description: e.target.value})} />
                <input className="form-input" placeholder="Salary Range" value={editing.salaryRange || ''} onChange={e=>setEditing({...editing, salaryRange: e.target.value})} />
                <input className="form-input" placeholder="Required Skills" value={editing.requiredSkills || ''} onChange={e=>setEditing({...editing, requiredSkills: e.target.value})} />
                <input className="form-input" placeholder="Education Required" value={editing.educationRequired || ''} onChange={e=>setEditing({...editing, educationRequired: e.target.value})} />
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
