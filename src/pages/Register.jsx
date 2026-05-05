import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Shirt, Mail, Lock, Eye, EyeOff, User, Phone } from 'lucide-react'
import { useAuthStore } from '../store/authStore'
import { useUsersStore } from '../store/usersStore'
import toast from 'react-hot-toast'

export default function Register() {
  const navigate = useNavigate()
  const login = useAuthStore((s) => s.login)
  const registerUser = useUsersStore((s) => s.registerUser)
  const [showPw, setShowPw] = useState(false)
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirm: '' })
  const [errors, setErrors] = useState({})

  const handleChange = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }))

  const validate = () => {
    const errs = {}
    if (!form.name.trim()) errs.name = 'Name is required'
    if (!form.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) errs.email = 'Valid email required'
    if (!form.phone.match(/^(\+63|0)\d{10}$/)) errs.phone = 'Valid PH phone required (e.g. 09171234567)'
    if (form.password.length < 6) errs.password = 'Password must be at least 6 characters'
    if (form.password !== form.confirm) errs.confirm = 'Passwords do not match'
    return errs
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }
    setErrors({})
    setLoading(true)
    try {
      await new Promise((r) => setTimeout(r, 700))
      const newUser = { name: form.name, email: form.email, phone: form.phone, role: 'user' }
      registerUser(newUser)
      login(newUser, 'mock-token-' + Date.now())
      toast.success('Account created! Welcome, ' + form.name)
      navigate('/dashboard')
    } catch {
      toast.error('Registration failed. Try again.')
    } finally {
      setLoading(false)
    }
  }

  const inputClass = (field) =>
    `w-full pl-9 pr-4 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#e94560]/30 focus:border-[#e94560] transition-colors ${errors[field] ? 'border-red-400 bg-red-50' : 'border-gray-200'}`

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#1a1a2e] via-[#16213e] to-[#0f3460] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-[#e94560] rounded-2xl mb-4">
            <Shirt size={28} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white">Create an account</h1>
          <p className="text-white/50 text-sm mt-1">Sign up to start designing and ordering</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-2xl p-8 shadow-xl space-y-4">

          {/* Full Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Full Name</label>
            <div className="relative">
              <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={form.name}
                onChange={handleChange('name')}
                placeholder="Juan dela Cruz"
                className={inputClass('name')}
              />
            </div>
            {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
          </div>

          {/* Email */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
            <div className="relative">
              <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="email"
                value={form.email}
                onChange={handleChange('email')}
                placeholder="you@example.com"
                className={inputClass('email')}
              />
            </div>
            {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email}</p>}
          </div>

          {/* Phone */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Phone Number</label>
            <div className="relative">
              <Phone size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={form.phone}
                onChange={handleChange('phone')}
                placeholder="09171234567"
                className={inputClass('phone')}
              />
            </div>
            {errors.phone && <p className="text-xs text-red-500 mt-1">{errors.phone}</p>}
          </div>

          {/* Password */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Password</label>
            <div className="relative">
              <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type={showPw ? 'text' : 'password'}
                value={form.password}
                onChange={handleChange('password')}
                placeholder="Min. 6 characters"
                className={`w-full pl-9 pr-10 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#e94560]/30 focus:border-[#e94560] transition-colors ${errors.password ? 'border-red-400 bg-red-50' : 'border-gray-200'}`}
              />
              <button type="button" onClick={() => setShowPw(!showPw)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {errors.password && <p className="text-xs text-red-500 mt-1">{errors.password}</p>}
          </div>

          {/* Confirm Password */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Confirm Password</label>
            <div className="relative">
              <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type={showPw ? 'text' : 'password'}
                value={form.confirm}
                onChange={handleChange('confirm')}
                placeholder="Re-enter password"
                className={`w-full pl-9 pr-4 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#e94560]/30 focus:border-[#e94560] transition-colors ${errors.confirm ? 'border-red-400 bg-red-50' : 'border-gray-200'}`}
              />
            </div>
            {errors.confirm && <p className="text-xs text-red-500 mt-1">{errors.confirm}</p>}
          </div>

          <button type="submit" disabled={loading}
            className="w-full bg-[#e94560] hover:bg-[#c73652] disabled:opacity-60 text-white font-semibold py-3 rounded-xl transition-colors mt-2">
            {loading ? 'Creating account...' : 'Create Account'}
          </button>

          <p className="text-center text-sm text-gray-500">
            Already have an account?{' '}
            <Link to="/login" className="text-[#e94560] font-medium hover:underline">Sign in</Link>
          </p>
        </form>
      </div>
    </div>
  )
}
