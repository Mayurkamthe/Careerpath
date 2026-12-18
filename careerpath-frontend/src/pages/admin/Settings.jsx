import { useState, useEffect } from 'react'
import { AdminSidebar } from '../../components/Sidebar'
import { getSettings, saveSettings } from '../../api/client'

export default function Settings() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState('')

  useEffect(() => {
    getSettings().then(r => setData(r.data.data)).finally(() => setLoading(false))
  }, [])

  const handleChange = (id, value) => {
    setData(data.map(s => s.id === id ? { ...s, settingValue: value } : s))
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    const payload = {}
    data.forEach(s => { payload[`setting_${s.settingKey}`] = s.settingValue })
    try {
      await saveSettings(payload)
      setMsg('Settings saved successfully!')
    } catch {
      setMsg('Failed to save settings')
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <AdminSidebar />
      <main className="main-content">
        <h2 className="section-title">System Settings</h2>
        {msg && <div className="alert alert-info" style={{ marginBottom: '20px' }}>{msg}</div>}

        {loading ? <p>Loading...</p> : (
          <form onSubmit={handleSave} className="card" style={{ padding: '24px', maxWidth: '600px' }}>
            {data.map(s => (
              <div key={s.id} style={{ marginBottom: '16px' }}>
                <label className="form-label">{s.settingKey.replace(/_/g, ' ')}</label>
                <input 
                  type="text" 
                  className="form-input" 
                  value={s.settingValue || ''} 
                  onChange={e => handleChange(s.id, e.target.value)} 
                />
              </div>
            ))}
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : 'Save Settings'}
            </button>
          </form>
        )}
      </main>
    </>
  )
}
