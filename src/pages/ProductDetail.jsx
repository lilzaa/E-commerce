import { useParams, Link, useNavigate } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { motion } from 'framer-motion'
import { Star, Heart, ShoppingCart, Minus, Plus, Truck, ShieldCheck, RefreshCw, ChevronRight } from 'lucide-react'
import { api, ResponseError } from '../api/client'
import { useCartStore, useWishlistStore, useAuthStore, useToastStore } from '../store'
import Spinner, { EmptyState } from '../components/Spinner'
import Breadcrumbs from '../components/Breadcrumbs'
import ProductCard from '../components/ProductCard'
import { formatPrice, cn, formatDate } from '../lib/utils'
import { PackageSearch } from 'lucide-react'

export default function ProductDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const qc = useQueryClient()
  const [qty, setQty] = useState(1)
  const [activeImg, setActiveImg] = useState(0)
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' })
  const addCart = useCartStore((s) => s.add)
  const toggleWish = useWishlistStore((s) => s.toggle)
  const wished = useWishlistStore((s) => s.ids.includes(id))
  const { user } = useAuthStore.getState()
  const toast = useToastStore((s) => s.push)

  const { data: product, isLoading } = useQuery({ queryKey: ['product', id], queryFn: () => api.getProduct(id) })
  const { data: related } = useQuery({ queryKey: ['related', id], queryFn: () => api.getRelatedProducts(id), enabled: !!product })

  const handleCart = async () => {
    try { await addCart(product._id, qty); toast('Added to cart', 'success') }
    catch (err) { if (err.status === 401) { toast('Please sign in first', 'info'); navigate('/login') } else toast(err.message, 'error') }
  }
  const handleBuyNow = async () => {
    try { await addCart(product._id, qty); navigate('/checkout') }
    catch (err) { if (err.status === 401) { toast('Please sign in first', 'info'); navigate('/login') } }
  }
  const handleWish = async () => {
    try { await toggleWish(product._id); toast(wished ? 'Removed from wishlist' : 'Added to wishlist', 'success') }
    catch (err) { if (err.status === 401) { toast('Please sign in first', 'info'); navigate('/login') } }
  }
  const submitReview = async (e) => {
    e.preventDefault()
    if (!user) { toast('Please sign in to review', 'info'); navigate('/login'); return }
    if (!reviewForm.comment.trim()) { toast('Please write a comment', 'error'); return }
    try {
      await api.addReview(product._id, reviewForm)
      setReviewForm({ rating: 5, comment: '' })
      toast('Review added', 'success')
      qc.invalidateQueries({ queryKey: ['product', id] })
    } catch (err) { toast(err.message, 'error') }
  }

  if (isLoading) return <Spinner />
  if (!product) return <EmptyState icon={PackageSearch} title="Product not found" message="The product you are looking for does not exist." actionLabel="Back to shop" actionTo="/shop" />

  const discount = product.comparePrice ? Math.round((1 - product.price / product.comparePrice) * 100) : 0

  return (
    <div className="container-app py-8">
      <Breadcrumbs items={[{ label: 'Shop', to: '/shop' }, { label: product.name }]} />

      <div className="grid lg:grid-cols-2 gap-10">
        {/* Gallery */}
        <div>
          <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} className="relative aspect-square rounded-3xl overflow-hidden bg-ink-100 card">
            <img src={product.images[activeImg]} alt={product.name} className="w-full h-full object-cover" />
            {discount > 0 && <span className="absolute top-4 left-4 badge bg-primary-500 text-white">-{discount}%</span>}
          </motion.div>
          {product.images.length > 1 && (
            <div className="flex gap-3 mt-4">
              {product.images.map((img, i) => (
                <button key={i} onClick={() => setActiveImg(i)} className={cn('w-20 h-20 rounded-2xl overflow-hidden border-2 transition-all', activeImg === i ? 'border-primary-500' : 'border-transparent hover:border-ink-200')}>
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div>
          <p className="text-sm font-medium text-primary-600 uppercase tracking-wide">{product.brand}</p>
          <h1 className="font-display text-3xl md:text-4xl font-bold mt-2 text-balance">{product.name}</h1>

          <div className="flex items-center gap-3 mt-3">
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((n) => <Star key={n} className={cn('w-4 h-4', n <= Math.round(product.rating) ? 'fill-amber-400 text-amber-400' : 'text-ink-200')} />)}
            </div>
            <span className="text-sm text-ink-500">{product.rating} · {product.numReviews} reviews</span>
          </div>

          <div className="flex items-center gap-3 mt-5">
            <span className="text-4xl font-bold text-ink-900">{formatPrice(product.price)}</span>
            {product.comparePrice && <span className="text-xl text-ink-400 line-through">{formatPrice(product.comparePrice)}</span>}
            {discount > 0 && <span className="badge bg-emerald-100 text-emerald-700">Save {discount}%</span>}
          </div>

          <p className="text-ink-600 mt-5 leading-relaxed">{product.description}</p>

          <div className="flex items-center gap-2 mt-4">
            {product.stock > 0 ? (
              <span className="badge bg-emerald-100 text-emerald-700">In stock — {product.stock} available</span>
            ) : (
              <span className="badge bg-rose-100 text-rose-700">Out of stock</span>
            )}
            <span className="badge bg-ink-100 text-ink-600">{product.sold} sold</span>
          </div>

          {/* Quantity + actions */}
          <div className="flex items-center gap-4 mt-6">
            <div className="flex items-center border border-ink-200 rounded-full">
              <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="w-10 h-10 flex items-center justify-center hover:bg-ink-50 rounded-l-full"><Minus className="w-4 h-4" /></button>
              <span className="w-12 text-center font-semibold">{qty}</span>
              <button onClick={() => setQty((q) => Math.min(product.stock, q + 1))} className="w-10 h-10 flex items-center justify-center hover:bg-ink-50 rounded-r-full"><Plus className="w-4 h-4" /></button>
            </div>
            <button onClick={handleCart} disabled={product.stock === 0} className="btn-secondary flex-1">
              <ShoppingCart className="w-4 h-4" /> Add to cart
            </button>
            <button onClick={handleWish} className="w-12 h-12 rounded-full border border-ink-200 flex items-center justify-center hover:bg-ink-50 transition-colors">
              <Heart className={cn('w-5 h-5', wished ? 'fill-primary-500 text-primary-500' : 'text-ink-600')} />
            </button>
          </div>
          <button onClick={handleBuyNow} disabled={product.stock === 0} className="btn-primary w-full mt-3">
            Buy it now <ChevronRight className="w-4 h-4" />
          </button>

          {/* Trust */}
          <div className="grid grid-cols-3 gap-3 mt-6 pt-6 border-t border-ink-100">
            {[
              { icon: Truck, label: 'Free shipping' },
              { icon: ShieldCheck, label: '2-year warranty' },
              { icon: RefreshCw, label: '30-day returns' },
            ].map((f) => (
              <div key={f.label} className="flex flex-col items-center text-center gap-1">
                <f.icon className="w-5 h-5 text-primary-500" />
                <span className="text-xs text-ink-500">{f.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Reviews */}
      <section className="mt-16">
        <h2 className="section-title text-2xl mb-6">Customer reviews ({product.reviews?.length || 0})</h2>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            {product.reviews?.length === 0 ? (
              <div className="card p-8 text-center text-ink-500">No reviews yet. Be the first to review this product!</div>
            ) : (
              product.reviews?.map((r) => (
                <motion.div key={r._id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="card p-5">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center font-semibold">{r.name[0]}</div>
                      <div>
                        <p className="font-semibold text-sm">{r.name}</p>
                        <p className="text-xs text-ink-400">{formatDate(r.createdAt)}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((n) => <Star key={n} className={cn('w-3.5 h-3.5', n <= r.rating ? 'fill-amber-400 text-amber-400' : 'text-ink-200')} />)}
                    </div>
                  </div>
                  <p className="text-ink-600 text-sm mt-2">{r.comment}</p>
                </motion.div>
              ))
            )}
          </div>

          {/* Review form */}
          <div className="card p-6 h-fit sticky top-24">
            <h3 className="font-bold text-lg mb-4">Write a review</h3>
            <form onSubmit={submitReview} className="space-y-4">
              <div>
                <label className="text-sm font-medium text-ink-700 block mb-2">Your rating</label>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button key={n} type="button" onClick={() => setReviewForm((f) => ({ ...f, rating: n }))}>
                      <Star className={cn('w-7 h-7 transition-colors', n <= reviewForm.rating ? 'fill-amber-400 text-amber-400' : 'text-ink-200 hover:text-amber-300')} />
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-ink-700 block mb-2">Your review</label>
                <textarea value={reviewForm.comment} onChange={(e) => setReviewForm((f) => ({ ...f, comment: e.target.value }))} rows={4} placeholder="Share your thoughts..." className="input resize-none" />
              </div>
              <button type="submit" className="btn-primary w-full">Submit review</button>
            </form>
          </div>
        </div>
      </section>

      {/* Related */}
      {related && related.length > 0 && (
        <section className="mt-16">
          <h2 className="section-title text-2xl mb-6">You might also like</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
            {related.map((p, i) => <ProductCard key={p._id} product={p} index={i} />)}
          </div>
        </section>
      )}
    </div>
  )
}
