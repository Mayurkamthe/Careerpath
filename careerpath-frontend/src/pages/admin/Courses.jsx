import { useState, useEffect } from 'react'
import { AdminSidebar } from '../../components/Sidebar'
import { getAdminCourses, saveCourse, deleteCourse } from '../../api/client'

export default function Courses() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState({})

  const load = () => getAdminCourses().then(r => setData(r.data.data)).finally(() => setLoading(false))
  useEffect(() => { load() }, [])

  const handleSave = async (e) => {
    e.preventDefault(); await saveCourse(editing); setShowModal(false); load()
  }

  return (
    <>
      <AdminSidebar />
      <main className="main-content">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <h2 className="section-title">Manage Courses</h2>
          <button onClick={() => { setEditing({}); setShowModal(true) }} className="btn btn-primary">Add Course</button>
        </div>

        <div className="card" style={{ overflow: 'hidden' }}>
          <table className="data-table">
            <thead><tr><th>Title</th><th>Provider</th><th>Level</th><th>Price</th><th>Actions</th></tr></thead>
            <tbody>
              {data.map(c => (
                <tr key={c.id}>
                  <td>{c.title}</td><td>{c.provider}</td><td>{c.level}</td><td>{c.price}</td>
                  <td>
                    <button onClick={() => { setEditing(c); setShowModal(true) }} className="btn btn-sm btn-ghost" style={{ marginRight: '8px' }}>Edit</button>
                    <button onClick={async () => { if(confirm('Delete?')){ await deleteCourse(c.id); load() } }} className="btn btn-sm btn-danger">Del</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {showModal && (
          <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.5)', zIndex: 2000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div className="card" style={{ width: '500px', padding: '24px' }}>
              <h3 style={{ margin: '0 0 16px' }}>Course</h3>
              <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <input className="form-input" placeholder="Title" value={editing.title || ''} onChange={e=>setEditing({...editing, title: e.target.value})} required />
                <input className="form-input" placeholder="Provider" value={editing.provider || ''} onChange={e=>setEditing({...editing, provider: e.target.value})} />
                <input className="form-input" placeholder="Category" value={editing.category || ''} onChange={e=>setEditing({...editing, category: e.target.value})} />
                <textarea className="form-input" placeholder="Description" value={editing.description || ''} onChange={e=>setEditing({...editing, description: e.target.value})} />
                <input className="form-input" placeholder="Duration" value={editing.duration || ''} onChange={e=>setEditing({...editing, duration: e.target.value})} />
                <input className="form-input" placeholder="Price" value={editing.price || ''} onChange={e=>setEditing({...editing, price: e.target.value})} />
                <input className="form-input" placeholder="Level" value={editing.level || ''} onChange={e=>setEditing({...editing, level: e.target.value})} />
                <input className="form-input" placeholder="URL" value={editing.url || ''} onChange={e=>setEditing({...editing, url: e.target.value})} />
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
