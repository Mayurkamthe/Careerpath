import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const Icon = ({ d }) => (
  <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={d} />
  </svg>
)

const ICONS = {
  dashboard: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6',
  profile: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z',
  assessment: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4',
  interest: 'M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z',
  personality: 'M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z',
  report: 'M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z',
  careers: 'M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z',
  courses: 'M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253',
  jobs: 'M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4',
  internships: 'M13 10V3L4 14h7v7l9-11h-7z',
  chat: 'M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z',
  users: 'M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z',
  questions: 'M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z',
  settings: 'M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065zM15 12a3 3 0 11-6 0 3 3 0 016 0z',
  students: 'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z',
  logout: 'M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1',
}

function SidebarLink({ to, icon, children }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) => 
        `flex items-center gap-3 px-4 py-2.5 mx-3 my-1 rounded-lg text-sm font-medium transition-colors duration-200 ${
          isActive 
            ? 'bg-indigo-50 text-indigo-700' 
            : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
        }`
      }
    >
      <div className="w-5 h-5 flex-shrink-0 opacity-80">
        <Icon d={ICONS[icon]} />
      </div>
      {children}
    </NavLink>
  )
}

function SidebarBase({ title, subtitle, children }) {
  const [open, setOpen] = useState(false)
  const { logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => { logout(); navigate('/login') }

  return (
    <>
      {/* Mobile topbar */}
      <div className="md:hidden flex items-center shrink-0 px-6 py-4 bg-white border-b border-slate-200 sticky top-0 z-20">
        <button 
          onClick={() => setOpen(o => !o)} 
          className="mr-4 text-slate-700 hover:text-slate-900 focus:outline-none"
        >
          <svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
        <span className="font-display text-lg font-bold text-slate-900">
          Career<span className="text-indigo-600">Path</span>
        </span>
      </div>

      {/* Overlay */}
      {open && (
        <div 
          onClick={() => setOpen(false)} 
          className="fixed inset-0 bg-slate-900/50 z-40 md:hidden transition-opacity" 
        />
      )}

      {/* Sidebar */}
      <nav 
        className={`fixed md:relative top-0 left-0 h-full w-64 shrink-0 bg-white border-r border-slate-200 flex flex-col z-50 transform transition-transform duration-300 ease-in-out ${
          open ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        <div className="p-6 border-b border-slate-100">
          <div className="font-display text-2xl font-bold tracking-tight text-slate-900">
            Career<span className="text-indigo-600">Path</span>
          </div>
          <div className="text-xs font-medium text-slate-500 mt-1 uppercase tracking-wider">{subtitle}</div>
        </div>
        
        <div className="py-4 flex-1 overflow-y-auto">
          {children}
        </div>
        
        <div className="p-4 border-t border-slate-100">
          <button 
            onClick={handleLogout} 
            className="flex items-center gap-3 px-4 py-2.5 w-full rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors duration-200"
          >
            <div className="w-5 h-5 flex-shrink-0 opacity-80">
              <Icon d={ICONS.logout} />
            </div>
            Logout
          </button>
        </div>
      </nav>
    </>
  )
}

function SectionLabel({ children }) {
  return (
    <p className="px-6 py-2 text-xs font-bold uppercase tracking-wider text-slate-400 mt-2">
      {children}
    </p>
  )
}

export function StudentSidebar() {
  return (
    <SidebarBase subtitle="Student Portal">
      <SectionLabel>Main</SectionLabel>
      <SidebarLink to="/student/dashboard" icon="dashboard">Dashboard</SidebarLink>
      <SidebarLink to="/student/profile" icon="profile">My Profile</SidebarLink>
      <SectionLabel>Assessments</SectionLabel>
      <SidebarLink to="/student/assessment/aptitude" icon="assessment">Aptitude Test</SidebarLink>
      <SidebarLink to="/student/assessment/interest" icon="interest">Interest Survey</SidebarLink>
      <SidebarLink to="/student/assessment/personality" icon="personality">Personality Test</SidebarLink>
      <SidebarLink to="/student/report" icon="report">AI Career Report</SidebarLink>
      <SectionLabel>Career Tools</SectionLabel>
      <SidebarLink to="/student/resume-ats" icon="report">Resume & ATS</SidebarLink>
      <SidebarLink to="/student/mock-interview" icon="chat">Mock Interviews</SidebarLink>
      <SectionLabel>Explore</SectionLabel>
      <SidebarLink to="/student/careers" icon="careers">Careers</SidebarLink>
      <SidebarLink to="/student/courses" icon="courses">Courses</SidebarLink>
      <SidebarLink to="/student/jobs" icon="jobs">Jobs</SidebarLink>
      <SidebarLink to="/student/internships" icon="internships">Internships</SidebarLink>
      <SidebarLink to="/student/chat" icon="chat">AI Chat</SidebarLink>
    </SidebarBase>
  )
}

export function AdminSidebar() {
  return (
    <SidebarBase subtitle="Admin Panel">
      <SidebarLink to="/admin/dashboard" icon="dashboard">Dashboard</SidebarLink>
      <SidebarLink to="/admin/users" icon="users">Users</SidebarLink>
      <SidebarLink to="/admin/questions" icon="questions">Questions</SidebarLink>
      <SidebarLink to="/admin/careers" icon="careers">Careers</SidebarLink>
      <SidebarLink to="/admin/courses" icon="courses">Courses</SidebarLink>
      <SidebarLink to="/admin/jobs" icon="jobs">Jobs</SidebarLink>
      <SidebarLink to="/admin/internships" icon="internships">Internships</SidebarLink>
      <SidebarLink to="/admin/reports" icon="report">AI Reports</SidebarLink>
      <SidebarLink to="/admin/settings" icon="settings">Settings</SidebarLink>
    </SidebarBase>
  )
}

export function CounselorSidebar() {
  return (
    <SidebarBase subtitle="Counselor Portal">
      <SidebarLink to="/counselor/dashboard" icon="dashboard">Dashboard</SidebarLink>
      <SidebarLink to="/counselor/students" icon="students">My Students</SidebarLink>
    </SidebarBase>
  )
}

export function ParentSidebar() {
  return (
    <SidebarBase subtitle="Parent Portal">
      <SidebarLink to="/parent/dashboard" icon="dashboard">Dashboard</SidebarLink>
    </SidebarBase>
  )
}
