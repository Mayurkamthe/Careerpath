import { useState, useEffect } from 'react'
import { StudentSidebar } from '../../components/Sidebar'
import { getStudentProfile, saveStudentProfile, uploadStudentPhoto } from '../../api/client'

export default function Profile() {
  const [profile, setProfile] = useState({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState({ text: '', type: '' })

  useEffect(() => {
    getStudentProfile()
      .then(r => setProfile(r.data.data || {}))
      .catch(e => setMsg({ text: 'Failed to load profile', type: 'error' }))
      .finally(() => setLoading(false))
  }, [])

  const handleChange = (e) => {
    setProfile({ ...profile, [e.target.name]: e.target.value })
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    setMsg({ text: '', type: '' })
    try {
      // Only send flat editable fields as strings (backend expects Map<String, String>)
      const payload = {}
      const fields = [
        'dateOfBirth','gender','address','city','state',
        'currentClass','school','board',
        'mathMarks','scienceMarks','englishMarks','overallPercentage',
        'sscPercentage','hscPercentage','diplomaPercentage','degreePercentage','cgpa',
        'skills','interests','hobbies','careerGoal',
        'softSkills','languages','certifications','projects','preferredLocation'
      ]
      fields.forEach(f => {
        const val = profile[f]
        payload[f] = val != null ? String(val) : ''
      })
      await saveStudentProfile(payload)
      setMsg({ text: 'Profile saved successfully!', type: 'success' })
    } catch (err) {
      setMsg({ text: 'Failed to save profile', type: 'error' })
    } finally {
      setSaving(false)
    }
  }

  const handlePhotoUpload = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    const formData = new FormData()
    formData.append('photo', file)
    
    try {
      const res = await uploadStudentPhoto(formData)
      setProfile({ ...profile, profilePhoto: res.data.data })
      setMsg({ text: 'Photo uploaded!', type: 'success' })
    } catch (err) {
      setMsg({ text: 'Photo upload failed', type: 'error' })
    }
  }

  if (loading) return <><StudentSidebar /><main className="main-content">Loading...</main></>

  return (
    <>
      <StudentSidebar />
      <main className="main-content">
        <h2 className="section-title">My Profile</h2>
        
        {msg.text && (
          <div className={`alert alert-${msg.type}`} style={{ marginBottom: '20px' }}>
            {msg.text}
          </div>
        )}

        <div className="card" style={{ padding: '24px', display: 'flex', gap: '24px', marginBottom: '24px' }}>
          <div style={{ width: '120px', textAlign: 'center' }}>
            <div style={{ width: '120px', height: '120px', borderRadius: '50%', background: '#e5e7eb', overflow: 'hidden', marginBottom: '12px' }}>
              {profile.profilePhoto ? (
                <img src={`/uploads/${profile.profilePhoto}`} alt="Profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                <svg viewBox="0 0 24 24" fill="#9ca3af" style={{ width: '100%', height: '100%', padding: '20px' }}><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>
              )}
            </div>
            <label className="btn btn-sm btn-ghost" style={{ cursor: 'pointer', display: 'block', padding: '4px 8px' }}>
              Change
              <input type="file" hidden accept="image/*" onChange={handlePhotoUpload} />
            </label>
          </div>
          <div>
            <h3 style={{ margin: '0 0 4px', fontSize: '20px' }}>{profile.user?.fullName}</h3>
            <p style={{ color: '#6b7280', margin: '0 0 12px' }}>{profile.user?.email}</p>
            <div className="badge badge-blue">Profile {profile.profileCompletion || 0}% Complete</div>
          </div>
        </div>

        <form onSubmit={handleSave} className="card" style={{ padding: '24px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '24px' }}>
            {/* Personal Details */}
            <div style={{ gridColumn: '1 / -1' }}><h4 style={{ margin: '0 0 12px', borderBottom: '1px solid #e5e7eb', paddingBottom: '8px' }}>Personal Details</h4></div>
            
            <div>
              <label className="form-label">Date of Birth</label>
              <input type="date" name="dateOfBirth" className="form-input" value={profile.dateOfBirth || ''} onChange={handleChange} />
            </div>
            <div>
              <label className="form-label">Gender</label>
              <select name="gender" className="form-input" value={profile.gender || ''} onChange={handleChange}>
                <option value="">Select Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label className="form-label">City</label>
              <input type="text" name="city" className="form-input" value={profile.city || ''} onChange={handleChange} />
            </div>
            <div>
              <label className="form-label">State</label>
              <input type="text" name="state" className="form-input" value={profile.state || ''} onChange={handleChange} />
            </div>
            <div style={{ gridColumn: '1 / -1' }}>
              <label className="form-label">Address</label>
              <input type="text" name="address" className="form-input" value={profile.address || ''} onChange={handleChange} />
            </div>

            {/* Academic */}
            <div style={{ gridColumn: '1 / -1' }}><h4 style={{ margin: '20px 0 12px', borderBottom: '1px solid #e5e7eb', paddingBottom: '8px' }}>Academic Info</h4></div>
            
            <div>
              <label className="form-label">School/College</label>
              <input type="text" name="school" className="form-input" value={profile.school || ''} onChange={handleChange} />
            </div>
            <div>
              <label className="form-label">Current Class/Year</label>
              <input type="text" name="currentClass" className="form-input" value={profile.currentClass || ''} onChange={handleChange} />
            </div>
            <div>
              <label className="form-label">Board/University</label>
              <input type="text" name="board" className="form-input" value={profile.board || ''} onChange={handleChange} />
            </div>
            <div>
              <label className="form-label">Overall Percentage / CGPA</label>
              <input type="number" step="0.1" name="overallPercentage" className="form-input" value={profile.overallPercentage || ''} onChange={handleChange} />
            </div>

            {/* Interests & Goals */}
            <div style={{ gridColumn: '1 / -1' }}><h4 style={{ margin: '20px 0 12px', borderBottom: '1px solid #e5e7eb', paddingBottom: '8px' }}>Interests & Goals</h4></div>
            
            <div>
              <label className="form-label">Skills</label>
              <input type="text" name="skills" className="form-input" value={profile.skills || ''} onChange={handleChange} placeholder="e.g. Coding, Writing" />
            </div>
            <div>
              <label className="form-label">Interests</label>
              <input type="text" name="interests" className="form-input" value={profile.interests || ''} onChange={handleChange} />
            </div>
            <div style={{ gridColumn: '1 / -1' }}>
              <label className="form-label">Career Goal</label>
              <input type="text" name="careerGoal" className="form-input" value={profile.careerGoal || ''} onChange={handleChange} placeholder="What do you want to become?" />
            </div>
          </div>

          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving...' : 'Save Profile'}
          </button>
        </form>
      </main>
    </>
  )
}
