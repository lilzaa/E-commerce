import { useState } from 'react'
import { useSearchParams, useNavigate, Link } from 'react-router-dom'
import { Lock, Eye, EyeOff } from 'lucide-react'
import { api } from '../api/client'
import { useToastStore } from '../store'
import AuthLayout from '../components/AuthLayout'

export default function ResetPassword() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const toast = useToastStore((s) => s.push)
  const [form, setForm] = useState({ token: params.get('token') || '', password: '', confirm: '' })
  const [show, setShow] = useState(false)
  const [loading, setLoading] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    if (form.password !== form.confirm) { toast('Passwords do not match', 'error'); return }
    if (form.password.length < 6) { toast('Password must be at least 6 characters', 'error'); return }
    setLoading(true)
    try {
      await api.resetPassword({ token: form.token, password: form.password })
      toast('Password reset successfully', 'success')
      navigate('/login')
    } catch (err) { toast(err.message, 'error'); setLoading(false) }
  }

  return (
    <AuthLayout title="Reset password" subtitle="Enter your new password and the reset token."
      footer={<>Back to <Link to="/login" className="text-primary-600 font-semibold">Sign in</Link></>}>
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="text-sm font-medium text-ink-700 block mb-1.5">Reset token</label>
          <input value={form.token} onChange={(e) => setForm((f) => ({ ...f, token: e.target.value }))} required className="input font-mono text-xs" placeholder="rst_xxx" />
        </div>
        <div>
          <label className="text-sm font-medium text-ink-700 block mb-1.5">New password</label>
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
          {loading ? <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" /> : 'Reset password'}
        </button>
      </form>
    </AuthLayout>
  )
}
