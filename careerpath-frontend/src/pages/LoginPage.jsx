import { useState } from 'react'
import { useNavigate, Navigate } from 'react-router-dom'
import { login, registerSendOtp, registerVerify } from '../api/client'
import { useAuth } from '../context/AuthContext'
import { User, Lock, Eye, EyeOff, ArrowRight, CheckCircle2, Mail } from 'lucide-react'

export default function LoginPage() {
  const [isRegistering, setIsRegistering] = useState(false)
  const [otpSent, setOtpSent] = useState(false)
  
  // Login State
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  
  // Register State
  const [regName, setRegName] = useState('')
  const [regEmail, setRegEmail] = useState('')
  const [regPassword, setRegPassword] = useState('')
  const [otp, setOtp] = useState('')

  const [showPwd, setShowPwd] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)
  const { loginUser, isLoggedIn, user } = useAuth()
  const navigate = useNavigate()

  const ROLE_ROUTES = {
    STUDENT: '/student/dashboard',
    ADMIN: '/admin/dashboard',
    COUNSELOR: '/counselor/dashboard',
    PARENT: '/parent/dashboard',
  }

  // Already signed in: skip the login screen
  if (isLoggedIn && ROLE_ROUTES[user?.role]) return <Navigate to={ROLE_ROUTES[user.role]} replace />

  const handleLoginSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    setLoading(true)
    try {
      const res = await login(username.trim(), password)
      const data = res.data.data
      loginUser(data)
      navigate(ROLE_ROUTES[data.role] || '/login')
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid username or password.')
    } finally {
      setLoading(false)
    }
  }

  const handleSendOtp = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    setLoading(true)
    try {
      await registerSendOtp(regEmail.trim())
      setOtpSent(true)
      setSuccess('OTP sent to your email! (Check backend logs for dev)')
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send OTP')
    } finally {
      setLoading(false)
    }
  }

  const handleVerifyOtp = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    setLoading(true)
    try {
      await registerVerify({ email: regEmail.trim(), otp, fullName: regName, password: regPassword })
      setSuccess('Account created successfully! You can now sign in.')
      setIsRegistering(false)
      setOtpSent(false)
      setUsername(regEmail)
      setPassword('')
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid OTP')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="w-full h-full overflow-y-auto bg-white flex flex-col lg:flex-row font-sans text-slate-800">
      
      {/* Left Column - Branding (Hidden on mobile) */}
      <div className="hidden lg:flex lg:w-5/12 bg-slate-900 text-white relative flex-col justify-between p-12 overflow-hidden">
        {/* Decorative background */}
        <div className="absolute inset-0 z-0 opacity-20 pointer-events-none">
          <div className="absolute top-[-10%] right-[-5%] w-96 h-96 bg-indigo-500 rounded-full blur-3xl opacity-50"></div>
          <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] bg-indigo-600 rounded-full blur-3xl opacity-30"></div>
        </div>

        <div className="relative z-10 flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-600/30">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-white">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
            </svg>
          </div>
          <span className="font-display text-2xl font-bold tracking-tight">
            Career<span className="text-indigo-400">Path</span>
          </span>
        </div>

        <div className="relative z-10 my-16">
          <h1 className="text-4xl font-bold leading-tight mb-6">
            Discover your potential,<br/>shape your future.
          </h1>
          <p className="text-slate-300 text-lg leading-relaxed mb-10 max-w-md">
            Our AI-powered platform provides personalized guidance, insights, and roadmaps tailored specifically for students, parents, and educational counselors.
          </p>

          <div className="space-y-4">
            <div className="flex items-center gap-3 text-slate-300">
              <CheckCircle2 className="w-5 h-5 text-indigo-400" />
              <span>AI-driven career matching</span>
            </div>
            <div className="flex items-center gap-3 text-slate-300">
              <CheckCircle2 className="w-5 h-5 text-indigo-400" />
              <span>Personalized skill assessments</span>
            </div>
            <div className="flex items-center gap-3 text-slate-300">
              <CheckCircle2 className="w-5 h-5 text-indigo-400" />
              <span>Comprehensive progress tracking</span>
            </div>
          </div>
        </div>

        <div className="relative z-10 text-sm text-slate-400 font-medium border-t border-slate-800 pt-8 mt-auto">
          Trusted by educational institutions worldwide
        </div>
      </div>

      {/* Right Column - Form */}
      <div className="w-full lg:w-7/12 flex items-center justify-center p-6 sm:p-12 md:p-16 relative bg-slate-50 lg:bg-white min-h-full">
        
        <div className="w-full max-w-md mx-auto z-10 bg-white lg:bg-transparent p-8 lg:p-0 rounded-2xl lg:rounded-none shadow-xl lg:shadow-none shadow-slate-200/50 mt-12 lg:mt-0">
          
          <div className="mb-10 text-center lg:text-left">
            <h2 className="text-3xl font-bold text-slate-900 tracking-tight mb-2">
              {isRegistering ? 'Create Student Account' : 'Welcome back'}
            </h2>
            <p className="text-slate-500">
              {isRegistering 
                ? (otpSent ? 'Enter the verification code sent to your email.' : 'Sign up to kickstart your career journey.') 
                : 'Please enter your details to sign in.'}
            </p>
          </div>

          {error && (
            <div className="alert alert-error mb-6 flex items-start">
              <span className="ml-1">{error}</span>
            </div>
          )}
          {success && (
            <div className="alert alert-success mb-6 flex items-start bg-green-50 text-green-700 p-3 rounded-lg border border-green-200">
              <span className="ml-1">{success}</span>
            </div>
          )}

          {!isRegistering && (
            <form onSubmit={handleLoginSubmit} className="space-y-6">
              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-slate-700 ml-1">Username or Email</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <User className="w-5 h-5" />
                  </div>
                  <input
                    className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900"
                    type="text"
                    value={username}
                    onChange={e => setUsername(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-slate-700 ml-1">Password</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Lock className="w-5 h-5" />
                  </div>
                  <input
                    className="w-full pl-11 pr-12 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900"
                    type={showPwd ? 'text' : 'password'}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    required
                  />
                  <button type="button" tabIndex={-1} onClick={() => setShowPwd(v => !v)}
                    aria-label={showPwd ? 'Hide password' : 'Show password'}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600">
                    {showPwd ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 px-4 rounded-xl font-bold text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-70"
                disabled={loading}
              >
                {loading ? 'Authenticating...' : 'Sign In'}
              </button>
              
              <div className="text-center mt-4">
                <p className="text-sm text-slate-600">
                  Don't have an account?{' '}
                  <button type="button" onClick={() => {setIsRegistering(true); setError(''); setSuccess('');}} className="font-semibold text-indigo-600 hover:underline">
                    Sign up as a Student
                  </button>
                </p>
              </div>
            </form>
          )}

          {isRegistering && !otpSent && (
            <form onSubmit={handleSendOtp} className="space-y-6">
              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-slate-700 ml-1">Full Name</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <User className="w-5 h-5" />
                  </div>
                  <input
                    className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900"
                    type="text"
                    value={regName}
                    onChange={e => setRegName(e.target.value)}
                    required
                  />
                </div>
              </div>
              
              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-slate-700 ml-1">Email Address</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Mail className="w-5 h-5" />
                  </div>
                  <input
                    className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900"
                    type="email"
                    value={regEmail}
                    onChange={e => setRegEmail(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-slate-700 ml-1">Password</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Lock className="w-5 h-5" />
                  </div>
                  <input
                    className="w-full pl-11 pr-12 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900"
                    type={showPwd ? 'text' : 'password'}
                    value={regPassword}
                    onChange={e => setRegPassword(e.target.value)}
                    required
                  />
                  <button type="button" tabIndex={-1} onClick={() => setShowPwd(v => !v)}
                    aria-label={showPwd ? 'Hide password' : 'Show password'}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600">
                    {showPwd ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 px-4 rounded-xl font-bold text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-70"
                disabled={loading}
              >
                {loading ? 'Sending OTP...' : 'Send OTP to Email'}
              </button>

              <div className="text-center mt-4">
                <p className="text-sm text-slate-600">
                  Already have an account?{' '}
                  <button type="button" onClick={() => {setIsRegistering(false); setError(''); setSuccess('');}} className="font-semibold text-indigo-600 hover:underline">
                    Sign in
                  </button>
                </p>
              </div>
            </form>
          )}

          {isRegistering && otpSent && (
            <form onSubmit={handleVerifyOtp} className="space-y-6">
              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-slate-700 ml-1">OTP Verification Code</label>
                <div className="relative group">
                  <input
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 tracking-widest text-center text-lg"
                    type="text"
                    value={otp}
                    onChange={e => setOtp(e.target.value)}
                    placeholder="123456"
                    required
                    maxLength={6}
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 px-4 rounded-xl font-bold text-white bg-green-600 hover:bg-green-700 disabled:opacity-70"
                disabled={loading}
              >
                {loading ? 'Verifying...' : 'Verify & Create Account'}
              </button>
              
              <div className="text-center mt-4">
                <button type="button" onClick={() => setOtpSent(false)} className="text-sm font-semibold text-indigo-600 hover:underline">
                  Back
                </button>
              </div>
            </form>
          )}

        </div>
      </div>
    </div>
  )
}