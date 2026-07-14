import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Trash2, X } from 'lucide-react'
import { api } from '../../api/client'
import { useToastStore } from '../../store'
import Spinner from '../../components/Spinner'

export default function AdminCategories() {
  const qc = useQueryClient()
  const toast = useToastStore((s) => s.push)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ name: '', description: '' })

  const { data: categories, isLoading } = useQuery({ queryKey: ['categories'], queryFn: api.getCategories })
  const { data: products } = useQuery({ queryKey: ['products', { limit: 100 }], queryFn: () => api.getProducts({ limit: 100 }) })

  const submit = async (e) => {
    e.preventDefault()
    try { await api.adminCreateCategory(form); toast('Category created', 'success'); setShowForm(false); setForm({ name: '', description: '' }); qc.invalidateQueries({ queryKey: ['categories'] }) }
    catch (err) { toast(err.message, 'error') }
  }
  const handleDelete = async (id) => {
    if (!confirm('Delete this category?')) return
    try { await api.adminDeleteCategory(id); toast('Category deleted', 'success'); qc.invalidateQueries({ queryKey: ['categories'] }) }
    catch (err) { toast(err.message, 'error') }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-3xl font-bold">Categories</h1>
          <p className="text-ink-500 mt-1">{categories?.length || 0} categories</p>
        </div>
        <button onClick={() => setShowForm(true)} className="btn-primary"><Plus className="w-4 h-4" /> Add category</button>
      </div>

      {isLoading ? <Spinner /> : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {categories?.map((c, i) => {
            const count = products?.data?.filter((p) => p.category === c._id).length || 0
            return (
              <motion.div key={c._id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="card p-5">
                <div className="flex items-start justify-between">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary-100 to-accent-100 flex items-center justify-center">
                    <span className="text-xl font-bold gradient-text">{c.name[0]}</span>
                  </div>
                  <button onClick={() => handleDelete(c._id)} className="p-2 rounded-lg hover:bg-rose-50 text-rose-500"><Trash2 className="w-4 h-4" /></button>
                </div>
                <h3 className="font-bold mt-3">{c.name}</h3>
                <p className="text-sm text-ink-400 mt-0.5">{c.description}</p>
                <p className="text-xs text-ink-500 mt-3">{count} products</p>
              </motion.div>
            )
          })}
        </div>
      )}

      <AnimatePresence>
        {showForm && (
          <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4" onClick={() => setShowForm(false)}>
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="bg-white rounded-3xl w-full max-w-md" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-between p-6 border-b border-ink-100">
                <h2 className="font-bold text-lg">Add category</h2>
                <button onClick={() => setShowForm(false)}><X className="w-5 h-5" /></button>
              </div>
              <form onSubmit={submit} className="p-6 space-y-4">
                <div>
                  <label className="text-sm font-medium text-ink-700 block mb-1.5">Name</label>
                  <input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} required className="input" placeholder="e.g. Accessories" />
                </div>
                <div>
                  <label className="text-sm font-medium text-ink-700 block mb-1.5">Description</label>
                  <textarea value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} rows={3} className="input resize-none" />
                </div>
                <button type="submit" className="btn-primary w-full">Create category</button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
