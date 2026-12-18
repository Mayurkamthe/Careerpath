import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
})

// Attach JWT token to every request
api.interceptors.request.use(config => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Redirect to login on 401
api.interceptors.response.use(
  res => res,
  err => {
    const isLoginCall = err.config?.url?.includes('/auth/login')
    if (err.response?.status === 401 && !isLoginCall) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      if (window.location.pathname !== '/login') window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

// ── Auth ──────────────────────────────────────────────────────────────
export const login = (username, password) =>
  api.post('/auth/login', { username, password })
export const registerSendOtp = (email) =>
  api.post('/auth/register/send-otp', { email })
export const registerVerify = (data) =>
  api.post('/auth/register/verify', data)

// ── Student ───────────────────────────────────────────────────────────
export const getStudentDashboard = () => api.get('/student/dashboard')
export const getStudentProfile = () => api.get('/student/profile')
export const saveStudentProfile = (data) => api.put('/student/profile', data)
export const uploadStudentPhoto = (formData) =>
  api.post('/student/profile/photo', formData, { headers: { 'Content-Type': 'multipart/form-data' } })
export const getAssessmentQuestions = (type) => api.get(`/student/assessment/${type}`)
export const submitAssessment = (data) => api.post('/student/assessment/submit', data)
export const getStudentReport = () => api.get('/student/report')
export const generateReport = () => api.post('/student/report/generate')
export const getChatHistory = () => api.get('/student/chat/history')
export const sendChat = (message) => api.post('/student/chat/send', { message })
export const getStudentCareers = () => api.get('/student/careers')
export const getStudentCourses = () => api.get('/student/courses')
export const getStudentJobs = () => api.get('/student/jobs')
export const getStudentInternships = () => api.get('/student/internships')

// ── Skill Gap & Learning Path ────────────────────────────────────────
export const getSkillGap = (careerId) => api.get(`/student/skill-gap/${careerId}`)
export const generateSkillGap = (careerId) => api.post(`/student/skill-gap/${careerId}/generate`)
export const updateSkillGapProgress = (careerId, progressPercentage) =>
  api.put(`/student/skill-gap/${careerId}/progress`, { progressPercentage })

// ── Resume & ATS ─────────────────────────────────────────────────────
export const downloadResume = (format) =>
  api.get(`/student/resume/generate?format=${format || ''}`, { responseType: 'blob' })
export const analyzeResumeATS = (formData) =>
  api.post('/student/ats/analyze', formData, { headers: { 'Content-Type': 'multipart/form-data' } })
export const generateCoverLetter = (jobId) =>
  api.get(`/student/ats/cover-letter?jobId=${jobId}`)

// ── Mock Interviews ──────────────────────────────────────────────────
export const getInterviewSessions = () => api.get('/student/interviews')
export const startInterview = (payload) => api.post('/student/interviews/start', payload)
export const submitInterviewAnswer = (sessionId, payload) =>
  api.post(`/student/interviews/${sessionId}/answer`, payload)
export const completeInterview = (sessionId) =>
  api.post(`/student/interviews/${sessionId}/complete`)
export const uploadInterviewAudio = (sessionId, formData) =>
  api.post(`/student/interviews/${sessionId}/audio`, formData, { headers: { 'Content-Type': 'multipart/form-data' } })
export const uploadInterviewVideo = (sessionId, formData) =>
  api.post(`/student/interviews/${sessionId}/video`, formData, { headers: { 'Content-Type': 'multipart/form-data' } })

// ── Admin ─────────────────────────────────────────────────────────────
export const getAdminDashboard = () => api.get('/admin/dashboard')
export const getUsers = () => api.get('/admin/users')
export const saveUser = (data) => api.post('/admin/users/save', data)
export const deleteUser = (id) => api.delete(`/admin/users/${id}`)
export const getQuestions = () => api.get('/admin/questions')
export const saveQuestion = (data) => api.post('/admin/questions/save', data)
export const deleteQuestion = (id) => api.delete(`/admin/questions/${id}`)
export const aiGenerateQuestions = (params) =>
  api.post('/admin/questions/ai-generate', null, { params })
export const getAdminCareers = () => api.get('/admin/careers')
export const saveCareer = (data) => api.post('/admin/careers/save', data)
export const deleteCareer = (id) => api.delete(`/admin/careers/${id}`)
export const getAdminCourses = () => api.get('/admin/courses')
export const saveCourse = (data) => api.post('/admin/courses/save', data)
export const deleteCourse = (id) => api.delete(`/admin/courses/${id}`)
export const getAdminJobs = () => api.get('/admin/jobs')
export const saveJob = (data) => api.post('/admin/jobs/save', data)
export const deleteJob = (id) => api.delete(`/admin/jobs/${id}`)
export const getAdminInternships = () => api.get('/admin/internships')
export const saveInternship = (data) => api.post('/admin/internships/save', data)
export const deleteInternship = (id) => api.delete(`/admin/internships/${id}`)
export const getSettings = () => api.get('/admin/settings')
export const saveSettings = (data) => api.put('/admin/settings', data)
export const getAdminReports = () => api.get('/admin/reports')

// ── Counselor ─────────────────────────────────────────────────────────
export const getCounselorDashboard = () => api.get('/counselor/dashboard')
export const getCounselorStudents = () => api.get('/counselor/students')
export const getCounselorStudentDetail = (id) => api.get(`/counselor/student/${id}`)
export const addCounselorNote = (data) => api.post('/counselor/note', data)

// ── Parent ────────────────────────────────────────────────────────────
export const getParentDashboard = () => api.get('/parent/dashboard')
export const getParentStudentProgress = (id) => api.get(`/parent/student/${id}`)

export default api
