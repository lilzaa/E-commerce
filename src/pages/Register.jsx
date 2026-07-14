import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { User, Mail, Lock, Eye, EyeOff } from 'lucide-react'
import { useAuthStore, useToastStore } from '../store'
import AuthLayout from '../components/AuthLayout'

export default function Register() {
  const navigate = useNavigate()
  const register = useAuthStore((s) => s.register)
  const toast = useToastStore((s) => s.push)
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' })
  const [show, setShow] = useState(false)
  const [loading, setLoading] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    if (form.password !== form.confirm) { toast('Passwords do not match', 'error'); return }
    if (form.password.length < 6) { toast('Password must be at least 6 characters', 'error'); return }
    setLoading(true)
    try {
      const user = await register({ name: form.name, email: form.email, password: form.password })
      toast(`Welcome to Noor, ${user.name.split(' ')[0]}!`, 'success')
      navigate('/')
    } catch (err) { toast(err.message, 'error'); setLoading(false) }
  }

  return (
    <AuthLayout title="Create your account" subtitle="Join thousands of shoppers on Noor today."
      footer={<>Already have an account? <Link to="/login" className="text-primary-600 font-semibold">Sign in</Link></>}>
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="text-sm font-medium text-ink-700 block mb-1.5">Full name</label>
          <div className="relative">
            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-400" />
            <input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} required className="input pl-10" placeholder="Jane Doe" />
          </div>
        </div>
        <div>
          <label className="text-sm font-medium text-ink-700 block mb-1.5">Email</label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-400" />
            <input type="email" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} required className="input pl-10" placeholder="you@example.com" />
          </div>
        </div>
        <div>
          <label className="text-sm font-medium text-ink-700 block mb-1.5">Password</label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-400" />
            <input type={show ? 'text' : 'password'} value={form.password} onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))} required className="input pl-10 pr-10" placeholder="At least 6 characters" />
            <button type="button" onClick={() => setShow((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-400 hover:text-ink-600">{show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}</button>
          </div>
        </div>
        <div>
          <label className="text-sm font-medium text-ink-700 block mb-1.5">Confirm password</label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-400" />
            <input type={show ? 'text' : 'password'} value={form.confirm} onChange={(e) => setForm((f) => ({ ...f, confirm: e.target.value }))} required className="input pl-10" placeholder="Re-enter password" />
          </div>
        </div>
        <button type="submit" disabled={loading} className="btn-primary w-full">
          {loading ? <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" /> : 'Create account'}
        </button>
      </form>
    </AuthLayout>
  )
}
