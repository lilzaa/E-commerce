import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { User, Mail, Phone, MapPin, Save, Package, Heart, ShoppingBag } from 'lucide-react'
import { api } from '../api/client'
import { useAuthStore, useToastStore } from '../store'
import Breadcrumbs from '../components/Breadcrumbs'
import { formatDate, formatPrice } from '../lib/utils'

export default function Profile() {
  const { user, updateProfile } = useAuthStore()
  const toast = useToastStore((s) => s.push)
  const [form, setForm] = useState({ name: user.name, email: user.email, phone: user.phone || '', address: user.address || '' })
  const [saving, setSaving] = useState(false)

  const { data: orders } = useQuery({ queryKey: ['myOrders'], queryFn: api.getMyOrders })
  const totalSpent = orders?.reduce((s, o) => s + o.total, 0) || 0

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))

  const save = async (e) => {
    e.preventDefault()
    setSaving(true)
    try { await updateProfile(form); toast('Profile updated', 'success') }
    catch (err) { toast(err.message, 'error') }
    finally { setSaving(false) }
  }

  return (
    <div className="container-app py-8">
      <Breadcrumbs items={[{ label: 'Profile' }]} />

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Profile card */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="card p-6 text-center">
          <img src={user.avatar} alt={user.name} className="w-24 h-24 rounded-full mx-auto bg-ink-100" />
          <h2 className="font-display text-xl font-bold mt-4">{user.name}</h2>
          <p className="text-sm text-ink-400">{user.email}</p>
          {user.role === 'admin' && <span className="badge bg-primary-100 text-primary-700 mt-2">Administrator</span>}
          <p className="text-xs text-ink-400 mt-2">Member since {formatDate(user.createdAt)}</p>

          <div className="grid grid-cols-3 gap-2 mt-6 pt-6 border-t border-ink-100">
            <Stat icon={ShoppingBag} label="Orders" value={orders?.length || 0} />
            <Stat icon={Heart} label="Wishlist" value={0} />
            <Stat icon={Package} label="Spent" value={formatPrice(totalSpent)} small />
          </div>
        </motion.div>

        {/* Edit form */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="lg:col-span-2 card p-6">
          <h2 className="font-bold text-lg mb-5">Account information</h2>
          <form onSubmit={save} className="grid sm:grid-cols-2 gap-4">
            <Field icon={User} label="Full name" value={form.name} onChange={(v) => set('name', v)} />
            <Field icon={Mail} label="Email" value={form.email} onChange={(v) => set('email', v)} type="email" />
            <Field icon={Phone} label="Phone" value={form.phone} onChange={(v) => set('phone', v)} placeholder="+1 555 000 0000" />
            <Field icon={MapPin} label="Address" value={form.address} onChange={(v) => set('address', v)} placeholder="123 Main St, City" />
            <div className="sm:col-span-2">
              <button type="submit" disabled={saving} className="btn-primary">
                {saving ? <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" /> : <><Save className="w-4 h-4" /> Save changes</>}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </div>
  )
}

function Stat({ icon: Icon, label, value, small }) {
  return (
    <div className="text-center">
      <Icon className="w-5 h-5 text-primary-500 mx-auto mb-1" />
      <p className={`font-bold ${small ? 'text-sm' : 'text-lg'}`}>{value}</p>
      <p className="text-xs text-ink-400">{label}</p>
    </div>
  )
}
function Field({ icon: Icon, label, value, onChange, type = 'text', placeholder }) {
  return (
    <div>
      <label className="text-sm font-medium text-ink-700 block mb-1.5">{label}</label>
      <div className="relative">
        <Icon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-400" />
        <input type={type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="input pl-10" />
      </div>
    </div>
  )
}
