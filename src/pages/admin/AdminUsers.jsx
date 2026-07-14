import { useQuery, useQueryClient } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { Trash2, ShieldCheck, User as UserIcon } from 'lucide-react'
import { api } from '../../api/client'
import { useToastStore, useAuthStore } from '../../store'
import Spinner from '../../components/Spinner'
import { formatDate } from '../../lib/utils'

export default function AdminUsers() {
  const qc = useQueryClient()
  const toast = useToastStore((s) => s.push)
  const currentUser = useAuthStore((s) => s.user)

  const { data: users, isLoading } = useQuery({ queryKey: ['adminUsers'], queryFn: api.adminListUsers })

  const toggleRole = async (id, role) => {
    const newRole = role === 'admin' ? 'user' : 'admin'
    try { await api.adminUpdateUser(id, { role: newRole }); toast('User role updated', 'success'); qc.invalidateQueries({ queryKey: ['adminUsers'] }) }
    catch (err) { toast(err.message, 'error') }
  }
  const handleDelete = async (id) => {
    if (!confirm('Delete this user?')) return
    try { await api.adminDeleteUser(id); toast('User deleted', 'success'); qc.invalidateQueries({ queryKey: ['adminUsers'] }) }
    catch (err) { toast(err.message, 'error') }
  }

  if (isLoading) return <Spinner />

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display text-3xl font-bold">Users</h1>
        <p className="text-ink-500 mt-1">{users?.length || 0} registered users</p>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-ink-50">
              <tr className="text-left text-ink-500">
                <th className="px-4 py-3 font-medium">User</th>
                <th className="px-4 py-3 font-medium">Email</th>
                <th className="px-4 py-3 font-medium">Role</th>
                <th className="px-4 py-3 font-medium">Joined</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users?.map((u, i) => (
                <motion.tr key={u._id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }} className="border-t border-ink-50 hover:bg-ink-50/50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <img src={u.avatar} alt="" className="w-9 h-9 rounded-full bg-ink-100" />
                      <span className="font-medium">{u.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-ink-500">{u.email}</td>
                  <td className="px-4 py-3">
                    <span className={`badge capitalize ${u.role === 'admin' ? 'bg-primary-100 text-primary-700' : 'bg-ink-100 text-ink-600'}`}>{u.role}</span>
                  </td>
                  <td className="px-4 py-3 text-ink-500">{formatDate(u.createdAt)}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <button onClick={() => toggleRole(u._id, u.role)} disabled={u._id === currentUser._id}
                        className="p-2 rounded-lg hover:bg-ink-100 text-ink-600 disabled:opacity-30" title="Toggle admin">
                        {u.role === 'admin' ? <UserIcon className="w-4 h-4" /> : <ShieldCheck className="w-4 h-4" />}
                      </button>
                      <button onClick={() => handleDelete(u._id)} disabled={u._id === currentUser._id}
                        className="p-2 rounded-lg hover:bg-rose-50 text-rose-500 disabled:opacity-30"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
