import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'

// Pages
import LoginPage from './pages/LoginPage'
import StudentDashboard from './pages/student/Dashboard'
import StudentProfile from './pages/student/Profile'
import AssessmentPage from './pages/student/Assessment'
import ReportPage from './pages/student/Report'
import ChatPage from './pages/student/Chat'
import StudentCareers from './pages/student/Careers'
import StudentCourses from './pages/student/Courses'
import StudentJobs from './pages/student/Jobs'
import StudentInternships from './pages/student/Internships'
import LearningPath from './pages/student/LearningPath'
import ResumeATS from './pages/student/ResumeATS'
import MockInterview from './pages/student/MockInterview'

import AdminDashboard from './pages/admin/Dashboard'
import AdminUsers from './pages/admin/Users'
import AdminQuestions from './pages/admin/Questions'
import AdminCareers from './pages/admin/Careers'
import AdminCourses from './pages/admin/Courses'
import AdminJobs from './pages/admin/Jobs'
import AdminInternships from './pages/admin/Internships'
import AdminReports from './pages/admin/Reports'
import AdminSettings from './pages/admin/Settings'

import CounselorDashboard from './pages/counselor/Dashboard'
import CounselorStudents from './pages/counselor/Students'
import CounselorStudentDetail from './pages/counselor/StudentDetail'

import ParentDashboard from './pages/parent/Dashboard'
import ParentStudentProgress from './pages/parent/StudentProgress'

/** Protected route: redirects to /login if not authenticated */
function ProtectedRoute({ children, role }) {
  const { isLoggedIn, user } = useAuth()
  if (!isLoggedIn) return <Navigate to="/login" replace />
  if (role && user?.role !== role) return <Navigate to="/login" replace />
  return children
}

/** Root redirect based on role */
function RootRedirect() {
  const { isLoggedIn, user } = useAuth()
  if (!isLoggedIn) return <Navigate to="/login" replace />
  const routes = {
    STUDENT: '/student/dashboard',
    ADMIN: '/admin/dashboard',
    COUNSELOR: '/counselor/dashboard',
    PARENT: '/parent/dashboard',
  }
  return <Navigate to={routes[user?.role] || '/login'} replace />
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<RootRedirect />} />
          <Route path="/login" element={<LoginPage />} />

          {/* Student */}
          <Route path="/student/dashboard" element={<ProtectedRoute role="STUDENT"><StudentDashboard /></ProtectedRoute>} />
          <Route path="/student/profile" element={<ProtectedRoute role="STUDENT"><StudentProfile /></ProtectedRoute>} />
          <Route path="/student/assessment/:type" element={<ProtectedRoute role="STUDENT"><AssessmentPage /></ProtectedRoute>} />
          <Route path="/student/report" element={<ProtectedRoute role="STUDENT"><ReportPage /></ProtectedRoute>} />
          <Route path="/student/chat" element={<ProtectedRoute role="STUDENT"><ChatPage /></ProtectedRoute>} />
          <Route path="/student/careers" element={<ProtectedRoute role="STUDENT"><StudentCareers /></ProtectedRoute>} />
          <Route path="/student/courses" element={<ProtectedRoute role="STUDENT"><StudentCourses /></ProtectedRoute>} />
          <Route path="/student/jobs" element={<ProtectedRoute role="STUDENT"><StudentJobs /></ProtectedRoute>} />
          <Route path="/student/internships" element={<ProtectedRoute role="STUDENT"><StudentInternships /></ProtectedRoute>} />
          <Route path="/student/learning-path/:careerId" element={<ProtectedRoute role="STUDENT"><LearningPath /></ProtectedRoute>} />
          <Route path="/student/resume-ats" element={<ProtectedRoute role="STUDENT"><ResumeATS /></ProtectedRoute>} />
          <Route path="/student/mock-interview" element={<ProtectedRoute role="STUDENT"><MockInterview /></ProtectedRoute>} />

          {/* Admin */}
          <Route path="/admin/dashboard" element={<ProtectedRoute role="ADMIN"><AdminDashboard /></ProtectedRoute>} />
          <Route path="/admin/users" element={<ProtectedRoute role="ADMIN"><AdminUsers /></ProtectedRoute>} />
          <Route path="/admin/questions" element={<ProtectedRoute role="ADMIN"><AdminQuestions /></ProtectedRoute>} />
          <Route path="/admin/careers" element={<ProtectedRoute role="ADMIN"><AdminCareers /></ProtectedRoute>} />
          <Route path="/admin/courses" element={<ProtectedRoute role="ADMIN"><AdminCourses /></ProtectedRoute>} />
          <Route path="/admin/jobs" element={<ProtectedRoute role="ADMIN"><AdminJobs /></ProtectedRoute>} />
          <Route path="/admin/internships" element={<ProtectedRoute role="ADMIN"><AdminInternships /></ProtectedRoute>} />
          <Route path="/admin/reports" element={<ProtectedRoute role="ADMIN"><AdminReports /></ProtectedRoute>} />
          <Route path="/admin/settings" element={<ProtectedRoute role="ADMIN"><AdminSettings /></ProtectedRoute>} />

          {/* Counselor */}
          <Route path="/counselor/dashboard" element={<ProtectedRoute role="COUNSELOR"><CounselorDashboard /></ProtectedRoute>} />
          <Route path="/counselor/students" element={<ProtectedRoute role="COUNSELOR"><CounselorStudents /></ProtectedRoute>} />
          <Route path="/counselor/student/:id" element={<ProtectedRoute role="COUNSELOR"><CounselorStudentDetail /></ProtectedRoute>} />

          {/* Parent */}
          <Route path="/parent/dashboard" element={<ProtectedRoute role="PARENT"><ParentDashboard /></ProtectedRoute>} />
          <Route path="/parent/student/:id" element={<ProtectedRoute role="PARENT"><ParentStudentProgress /></ProtectedRoute>} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
