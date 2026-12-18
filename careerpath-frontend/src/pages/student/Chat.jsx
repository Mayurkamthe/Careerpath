import { useState, useEffect, useRef } from 'react'
import { StudentSidebar } from '../../components/Sidebar'
import { getChatHistory, sendChat } from '../../api/client'

export default function Chat() {
  const [history, setHistory] = useState([])
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const endRef = useRef(null)

  useEffect(() => {
    getChatHistory()
      .then(r => setHistory(r.data.data))
      .catch(e => setError('Failed to load chat history'))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [history])

  const handleSend = async (e) => {
    e.preventDefault()
    if (!message.trim()) return

    const newMsg = { userMessage: message, aiResponse: '...' }
    setHistory(prev => [...prev, newMsg])
    setMessage('')
    setSending(true)

    try {
      const res = await sendChat(newMsg.userMessage)
      setHistory(prev => {
        const h = [...prev]
        h[h.length - 1].aiResponse = res.data.data.response
        return h
      })
    } catch (err) {
      setHistory(prev => {
        const h = [...prev]
        h[h.length - 1].aiResponse = 'Sorry, an error occurred.'
        return h
      })
    } finally {
      setSending(false)
    }
  }

  return (
    <>
      <StudentSidebar />
      <main className="main-content flex flex-col p-0 md:p-0">
        <div className="flex-1 flex flex-col h-full min-h-0 bg-slate-50">
          
          {/* Header */}
          <div className="px-6 py-4 border-b border-slate-200 bg-white shrink-0">
            <h2 className="text-xl font-bold text-slate-900">AI Career Counselor Chat</h2>
            <p className="text-sm text-slate-500">Ask about careers, courses, and guidance.</p>
          </div>
          
          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6">
            {loading && <div className="text-center text-slate-500 py-10">Loading chat history...</div>}
            {error && <div className="alert alert-error">{error}</div>}
            
            {history.length === 0 && !loading && !error && (
              <div className="text-center text-slate-500 py-10">
                No messages yet. Start asking questions below!
              </div>
            )}
            
            {history.map((chat, idx) => (
              <div key={idx} className="flex flex-col gap-4">
                <div className="self-end bg-indigo-600 text-white px-5 py-3 rounded-2xl rounded-tr-sm max-w-[85%] md:max-w-[75%] shadow-sm">
                  {chat.userMessage}
                </div>
                <div className="self-start bg-white border border-slate-200 text-slate-800 px-5 py-3 rounded-2xl rounded-tl-sm max-w-[85%] md:max-w-[75%] shadow-sm leading-relaxed">
                  {chat.aiResponse === '...' ? (
                    <span className="flex gap-1 items-center h-5">
                      <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce"></span>
                      <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{animationDelay: '150ms'}}></span>
                      <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{animationDelay: '300ms'}}></span>
                    </span>
                  ) : (
                    chat.aiResponse
                  )}
                </div>
              </div>
            ))}
            <div ref={endRef} />
          </div>
          
          {/* Input Area */}
          <div className="p-4 bg-white border-t border-slate-200 shrink-0">
            <form onSubmit={handleSend} className="max-w-4xl mx-auto flex gap-3">
              <input 
                type="text" 
                className="form-input flex-1 shadow-inner bg-slate-50 border-slate-300 rounded-xl" 
                value={message} 
                onChange={e => setMessage(e.target.value)} 
                placeholder="Ask about careers, courses, or advice..." 
                disabled={sending}
              />
              <button 
                type="submit" 
                className="btn btn-primary rounded-xl px-6" 
                disabled={sending || !message.trim()}
              >
                Send
                <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                </svg>
              </button>
            </form>
          </div>

        </div>
      </main>
    </>
  )
}
