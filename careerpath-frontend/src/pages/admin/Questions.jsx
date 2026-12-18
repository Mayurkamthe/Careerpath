import { useState, useEffect } from 'react'
import { AdminSidebar } from '../../components/Sidebar'
import { getQuestions, saveQuestion, deleteQuestion, aiGenerateQuestions } from '../../api/client'

export default function Questions() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState({})
  
  const [aiType, setAiType] = useState('APTITUDE')
  const [aiTopic, setAiTopic] = useState('')
  const [aiCount, setAiCount] = useState(5)
  const [generating, setGenerating] = useState(false)

  const load = () => getQuestions().then(r => setData(r.data.data)).finally(() => setLoading(false))
  useEffect(() => { load() }, [])

  const handleSave = async (e) => {
    e.preventDefault()
    await saveQuestion(editing)
    setShowModal(false)
    load()
  }

  const handleDelete = async (id) => {
    if (confirm('Delete?')) { await deleteQuestion(id); load() }
  }

  const handleGenerate = async () => {
    setGenerating(true)
    try {
      const res = await aiGenerateQuestions({ questionType: aiType, topic: aiTopic, count: aiCount })
      if (!res.data.success) alert(res.data.message)
      load()
    } finally {
      setGenerating(false)
    }
  }

  return (
    <>
      <AdminSidebar />
      <main className="main-content">
        <h2 className="section-title">Manage Questions</h2>
        
        <div className="card" style={{ padding: '20px', marginBottom: '24px', background: '#f8fafc' }}>
          <h3 style={{ margin: '0 0 12px' }}>AI Generate Questions</h3>
          <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-end' }}>
            <div><label className="form-label">Type</label><select className="form-input" value={aiType} onChange={e=>setAiType(e.target.value)}><option>APTITUDE</option><option>INTEREST</option><option>PERSONALITY</option></select></div>
            <div><label className="form-label">Topic (optional)</label><input className="form-input" value={aiTopic} onChange={e=>setAiTopic(e.target.value)} /></div>
            <div><label className="form-label">Count</label><input type="number" className="form-input" value={aiCount} onChange={e=>setAiCount(e.target.value)} /></div>
            <button onClick={handleGenerate} className="btn btn-primary" disabled={generating}>{generating ? 'Generating...' : 'Generate with AI'}</button>
          </div>
        </div>

        <button onClick={() => { setEditing({ questionType: 'APTITUDE' }); setShowModal(true) }} className="btn btn-primary" style={{ marginBottom: '16px' }}>Add Question Manually</button>

        <div className="card" style={{ overflow: 'hidden' }}>
          <table className="data-table">
            <thead><tr><th>Type</th><th>Question</th><th>Correct Ans</th><th>Actions</th></tr></thead>
            <tbody>
              {data.map(q => (
                <tr key={q.id}>
                  <td><span className="badge badge-gray">{q.questionType}</span></td>
                  <td style={{ maxWidth: '300px' }}>{q.questionText}</td>
                  <td>{q.correctAnswer}</td>
                  <td>
                    <button onClick={() => { setEditing(q); setShowModal(true) }} className="btn btn-sm btn-ghost" style={{ marginRight: '8px' }}>Edit</button>
                    <button onClick={() => handleDelete(q.id)} className="btn btn-sm btn-danger">Del</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {showModal && (
          <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.5)', zIndex: 2000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div className="card" style={{ width: '500px', padding: '24px' }}>
              <h3 style={{ margin: '0 0 16px' }}>Question</h3>
              <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <select className="form-input" value={editing.questionType || ''} onChange={e=>setEditing({...editing, questionType: e.target.value})}><option>APTITUDE</option><option>INTEREST</option><option>PERSONALITY</option></select>
                <textarea className="form-input" placeholder="Question Text" value={editing.questionText || ''} onChange={e=>setEditing({...editing, questionText: e.target.value})} required />
                <input className="form-input" placeholder="Option A" value={editing.optionA || ''} onChange={e=>setEditing({...editing, optionA: e.target.value})} />
                <input className="form-input" placeholder="Option B" value={editing.optionB || ''} onChange={e=>setEditing({...editing, optionB: e.target.value})} />
                <input className="form-input" placeholder="Option C" value={editing.optionC || ''} onChange={e=>setEditing({...editing, optionC: e.target.value})} />
                <input className="form-input" placeholder="Option D" value={editing.optionD || ''} onChange={e=>setEditing({...editing, optionD: e.target.value})} />
                <input className="form-input" placeholder="Correct Answer (A/B/C/D)" value={editing.correctAnswer || ''} onChange={e=>setEditing({...editing, correctAnswer: e.target.value})} />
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
