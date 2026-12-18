import { useState, useEffect } from 'react'
import { AdminSidebar } from '../../components/Sidebar'
import { getUsers, saveUser, deleteUser } from '../../api/client'

export default function Users() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState({})

  const load = () => {
    getUsers().then(r => setUsers(r.data.data)).finally(() => setLoading(false))
  }
  useEffect(() => { load() }, [])

  const handleSave = async (e) => {
    e.preventDefault()
    await saveUser(editing)
    setShowModal(false)
    load()
  }

  const handleDelete = async (id) => {
    if (confirm('Delete this user?')) {
      await deleteUser(id)
      load()
    }
  }

  const openNew = () => {
    setEditing({ role: 'STUDENT' })
    setShowModal(true)
  }

  const openEdit = (u) => {
    setEditing({ ...u, password: '' })
    setShowModal(true)
  }

  return (
    <>
      <AdminSidebar />
      <main className="main-content">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <h2 className="section-title">Manage Users</h2>
          <button onClick={openNew} className="btn btn-primary">Add New User</button>
        </div>

        <div className="card" style={{ overflow: 'hidden' }}>
          <table className="data-table">
            <thead><tr><th>ID</th><th>Username</th><th>Name</th><th>Role</th><th>Email</th><th>Actions</th></tr></thead>
            <tbody>
              {users.map(u => (
                <tr key={u.id}>
                  <td>{u.id}</td>
                  <td>{u.username}</td>
                  <td>{u.fullName}</td>
                  <td><span className={`badge badge-${u.role === 'ADMIN' ? 'red' : u.role === 'COUNSELOR' ? 'amber' : 'blue'}`}>{u.role}</span></td>
                  <td>{u.email}</td>
                  <td>
                    <button onClick={() => openEdit(u)} className="btn btn-sm btn-ghost" style={{ marginRight: '8px' }}>Edit</button>
                    <button onClick={() => handleDelete(u.id)} className="btn btn-sm btn-danger">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {showModal && (
          <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.5)', zIndex: 2000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div className="card" style={{ width: '400px', padding: '24px' }}>
              <h3 style={{ margin: '0 0 16px' }}>{editing.id ? 'Edit User' : 'New User'}</h3>
              <form onSubmit={handleSave}>
                <div style={{ marginBottom: '12px' }}>
                  <label className="form-label">Username</label>
                  <input className="form-input" value={editing.username || ''} onChange={e => setEditing({...editing, username: e.target.value})} required />
                </div>
                <div style={{ marginBottom: '12px' }}>
                  <label className="form-label">Password {editing.id && '(Leave blank to keep current)'}</label>
                  <input className="form-input" type="password" value={editing.password || ''} onChange={e => setEditing({...editing, password: e.target.value})} required={!editing.id} />
                </div>
                <div style={{ marginBottom: '12px' }}>
                  <label className="form-label">Role</label>
                  <select className="form-input" value={editing.role || ''} onChange={e => setEditing({...editing, role: e.target.value})}>
                    <option value="STUDENT">Student</option>
                    <option value="PARENT">Parent</option>
                    <option value="COUNSELOR">Counselor</option>
                    <option value="ADMIN">Admin</option>
                  </select>
                </div>
                <div style={{ marginBottom: '12px' }}>
                  <label className="form-label">Full Name</label>
                  <input className="form-input" value={editing.fullName || ''} onChange={e => setEditing({...editing, fullName: e.target.value})} required />
                </div>
                <div style={{ marginBottom: '20px' }}>
                  <label className="form-label">Email</label>
                  <input className="form-input" type="email" value={editing.email || ''} onChange={e => setEditing({...editing, email: e.target.value})} />
                </div>
                <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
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
