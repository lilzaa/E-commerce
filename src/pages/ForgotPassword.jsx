import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Mail, Send } from 'lucide-react'
import { api } from '../api/client'
import { useToastStore } from '../store'
import AuthLayout from '../components/AuthLayout'

export default function ForgotPassword() {
  const toast = useToastStore((s) => s.push)
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)
  const [resetToken, setResetToken] = useState('')

  const submit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await api.forgotPassword(email)
      setResetToken(res.resetToken)
      setSent(true)
      toast('Reset link generated', 'success')
    } catch (err) { toast(err.message, 'error') }
    finally { setLoading(false) }
  }

  return (
    <AuthLayout title="Forgot password" subtitle="Enter your email and we'll send you a reset link."
      footer={<>Remember your password? <Link to="/login" className="text-primary-600 font-semibold">Sign in</Link></>}>
      {sent ? (
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-sm">
            <p className="font-semibold text-emerald-700 mb-1">Reset link sent!</p>
            <p className="text-emerald-600">In a real app, an email with a reset link would be sent to <strong>{email}</strong>.</p>
          </div>
          {resetToken && (
            <div className="p-4 rounded-2xl bg-ink-50 border border-ink-100 text-sm">
              <p className="text-ink-500 mb-1">Demo reset token (use it on the reset page):</p>
              <code className="block font-mono text-xs bg-white p-2 rounded-lg break-all">{resetToken}</code>
            </div>
          )}
          <Link to={`/reset-password?token=${resetToken}`} className="btn-primary w-full">Continue to reset</Link>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="text-sm font-medium text-ink-700 block mb-1.5">Email</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-400" />
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="input pl-10" placeholder="you@example.com" />
            </div>
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" /> : <><Send className="w-4 h-4" /> Send reset link</>}
          </button>
        </form>
      )}
    </AuthLayout>
  )
}
