import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Pencil, Trash2, X, Search } from 'lucide-react'
import { api } from '../../api/client'
import { useToastStore } from '../../store'
import Spinner from '../../components/Spinner'
import { formatPrice } from '../../lib/utils'

export default function AdminProducts() {
  const qc = useQueryClient()
  const toast = useToastStore((s) => s.push)
  const [search, setSearch] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState(null)

  const { data: products, isLoading } = useQuery({ queryKey: ['products', { limit: 100 }], queryFn: () => api.getProducts({ limit: 100 }) })
  const { data: categories } = useQuery({ queryKey: ['categories'], queryFn: api.getCategories })

  const filtered = products?.data?.filter((p) => p.name.toLowerCase().includes(search.toLowerCase())) || []

  const handleDelete = async (id) => {
    if (!confirm('Delete this product? This cannot be undone.')) return
    try { await api.adminDeleteProduct(id); toast('Product deleted', 'success'); qc.invalidateQueries({ queryKey: ['products'] }) }
    catch (err) { toast(err.message, 'error') }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-3xl font-bold">Products</h1>
          <p className="text-ink-500 mt-1">{products?.total || 0} products in catalog</p>
        </div>
        <button onClick={() => { setEditing(null); setShowForm(true) }} className="btn-primary"><Plus className="w-4 h-4" /> Add product</button>
      </div>

      <div className="relative mb-6 max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-400" />
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search products..." className="input pl-10" />
      </div>

      {isLoading ? <Spinner /> : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-ink-50">
                <tr className="text-left text-ink-500">
                  <th className="px-4 py-3 font-medium">Product</th>
                  <th className="px-4 py-3 font-medium">Category</th>
                  <th className="px-4 py-3 font-medium">Price</th>
                  <th className="px-4 py-3 font-medium">Stock</th>
                  <th className="px-4 py-3 font-medium">Sold</th>
                  <th className="px-4 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((p) => (
                  <tr key={p._id} className="border-t border-ink-50 hover:bg-ink-50/50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img src={p.images[0]} alt="" className="w-10 h-10 rounded-lg object-cover" />
                        <div className="min-w-0">
                          <p className="font-medium line-clamp-1">{p.name}</p>
                          <p className="text-xs text-ink-400">{p.brand}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-ink-500">{categories?.find((c) => c._id === p.category)?.name || '—'}</td>
                    <td className="px-4 py-3 font-semibold">{formatPrice(p.price)}</td>
                    <td className="px-4 py-3"><span className={p.stock < 15 ? 'text-amber-600 font-medium' : ''}>{p.stock}</span></td>
                    <td className="px-4 py-3 text-ink-500">{p.sold}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <button onClick={() => { setEditing(p); setShowForm(true) }} className="p-2 rounded-lg hover:bg-ink-100 text-ink-600"><Pencil className="w-4 h-4" /></button>
                        <button onClick={() => handleDelete(p._id)} className="p-2 rounded-lg hover:bg-rose-50 text-rose-500"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <AnimatePresence>
        {showForm && <ProductForm product={editing} categories={categories} onClose={() => setShowForm(false)} onSaved={() => { setShowForm(false); qc.invalidateQueries({ queryKey: ['products'] }) }} />}
      </AnimatePresence>
    </div>
  )
}

function ProductForm({ product, categories, onClose, onSaved }) {
  const toast = useToastStore((s) => s.push)
  const [form, setForm] = useState({
    name: product?.name || '', description: product?.description || '', price: product?.price || '',
    comparePrice: product?.comparePrice || '', category: product?.category || categories?.[0]?._id || '',
    brand: product?.brand || '', stock: product?.stock || '', images: product?.images?.join('\n') || '',
    isFeatured: product?.isFeatured || false,
  })
  const [saving, setSaving] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setSaving(true)
    const data = {
      ...form,
      price: +form.price,
      comparePrice: form.comparePrice ? +form.comparePrice : null,
      stock: +form.stock,
      images: form.images.split('\n').map((s) => s.trim()).filter(Boolean),
    }
    try {
      if (product) { await api.adminUpdateProduct(product._id, data); toast('Product updated', 'success') }
      else { await api.adminCreateProduct(data); toast('Product created', 'success') }
      onSaved()
    } catch (err) { toast(err.message, 'error'); setSaving(false) }
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4" onClick={onClose}>
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between p-6 border-b border-ink-100 sticky top-0 bg-white">
          <h2 className="font-bold text-lg">{product ? 'Edit product' : 'Add product'}</h2>
          <button onClick={onClose}><X className="w-5 h-5" /></button>
        </div>
        <form onSubmit={submit} className="p-6 space-y-4">
          <div>
            <label className="text-sm font-medium text-ink-700 block mb-1.5">Name</label>
            <input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} required className="input" />
          </div>
          <div>
            <label className="text-sm font-medium text-ink-700 block mb-1.5">Description</label>
            <textarea value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} rows={3} className="input resize-none" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-ink-700 block mb-1.5">Price ($)</label>
              <input type="number" step="0.01" value={form.price} onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))} required className="input" />
            </div>
            <div>
              <label className="text-sm font-medium text-ink-700 block mb-1.5">Compare price ($)</label>
              <input type="number" step="0.01" value={form.comparePrice} onChange={(e) => setForm((f) => ({ ...f, comparePrice: e.target.value }))} className="input" />
            </div>
            <div>
              <label className="text-sm font-medium text-ink-700 block mb-1.5">Brand</label>
              <input value={form.brand} onChange={(e) => setForm((f) => ({ ...f, brand: e.target.value }))} className="input" />
            </div>
            <div>
              <label className="text-sm font-medium text-ink-700 block mb-1.5">Category</label>
              <select value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))} className="input">
                {categories?.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium text-ink-700 block mb-1.5">Stock</label>
              <input type="number" value={form.stock} onChange={(e) => setForm((f) => ({ ...f, stock: e.target.value }))} required className="input" />
            </div>
            <div>
              <label className="text-sm font-medium text-ink-700 block mb-1.5">Featured</label>
              <label className="flex items-center gap-2 h-[52px]">
                <input type="checkbox" checked={form.isFeatured} onChange={(e) => setForm((f) => ({ ...f, isFeatured: e.target.checked }))} className="rounded text-primary-500 w-5 h-5" />
                <span className="text-sm text-ink-600">Mark as featured</span>
              </label>
            </div>
          </div>
          <div>
            <label className="text-sm font-medium text-ink-700 block mb-1.5">Image URLs (one per line)</label>
            <textarea value={form.images} onChange={(e) => setForm((f) => ({ ...f, images: e.target.value }))} rows={3} placeholder="https://..." className="input resize-none font-mono text-xs" />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="submit" disabled={saving} className="btn-primary flex-1">{saving ? 'Saving...' : 'Save product'}</button>
            <button type="button" onClick={onClose} className="btn-ghost">Cancel</button>
          </div>
        </form>
      </motion.div>
    </div>
  )
}
