import { Link } from 'react-router-dom'
import { Heart, ShoppingCart, Star } from 'lucide-react'
import { motion } from 'framer-motion'
import { useCartStore, useWishlistStore, useAuthStore, useToastStore } from '../store'
import { formatPrice, cn } from '../lib/utils'
import { ResponseError } from '../api/client'

export default function ProductCard({ product, index = 0 }) {
  const addCart = useCartStore((s) => s.add)
  const toggleWish = useWishlistStore((s) => s.toggle)
  const wished = useWishlistStore((s) => s.ids.includes(product._id))
  const { user } = useAuthStore.getState()
  const toast = useToastStore((s) => s.push)

  const handleCart = async (e) => {
    e.preventDefault()
    try { await addCart(product._id, 1); toast('Added to cart', 'success') }
    catch (err) { if (err.status === 401) toast('Please sign in to add to cart', 'info'); else toast(err.message, 'error') }
  }
  const handleWish = async (e) => {
    e.preventDefault()
    try { await toggleWish(product._id); toast(wished ? 'Removed from wishlist' : 'Added to wishlist', 'success') }
    catch (err) { if (err.status === 401) toast('Please sign in to use wishlist', 'info'); else toast(err.message, 'error') }
  }

  const discount = product.comparePrice ? Math.round((1 - product.price / product.comparePrice) * 100) : 0

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05, duration: 0.4 }}
    >
      <Link to={`/product/${product.slug || product._id}`} className="group card overflow-hidden hover:shadow-glow transition-all duration-300 hover:-translate-y-1 block">
        <div className="relative aspect-square overflow-hidden bg-ink-100">
          <img src={product.images[0]} alt={product.name} loading="lazy"
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
          <div className="absolute top-3 left-3 flex flex-col gap-1.5">
            {discount > 0 && <span className="badge bg-primary-500 text-white">-{discount}%</span>}
            {product.isFeatured && <span className="badge bg-accent-500 text-white">Featured</span>}
            {product.stock < 15 && product.stock > 0 && <span className="badge bg-amber-100 text-amber-700">Low stock</span>}
            {product.stock === 0 && <span className="badge bg-rose-100 text-rose-700">Out of stock</span>}
          </div>
          <button onClick={handleWish}
            className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/80 backdrop-blur flex items-center justify-center hover:bg-white transition-colors shadow-soft">
            <Heart className={cn('w-4 h-4', wished ? 'fill-primary-500 text-primary-500' : 'text-ink-600')} />
          </button>
        </div>
        <div className="p-4">
          <p className="text-xs font-medium text-ink-400 uppercase tracking-wide">{product.brand}</p>
          <h3 className="font-semibold text-ink-900 mt-1 line-clamp-2 group-hover:text-primary-600 transition-colors">{product.name}</h3>
          <div className="flex items-center gap-1 mt-1.5">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            <span className="text-xs text-ink-500">{product.rating} ({product.numReviews})</span>
          </div>
          <div className="flex items-end justify-between mt-3">
            <div>
              <span className="text-lg font-bold text-ink-900">{formatPrice(product.price)}</span>
              {product.comparePrice && <span className="ml-2 text-sm text-ink-400 line-through">{formatPrice(product.comparePrice)}</span>}
            </div>
            <button onClick={handleCart} disabled={product.stock === 0}
              className="w-10 h-10 rounded-full bg-ink-900 text-white hover:bg-primary-500 flex items-center justify-center transition-colors disabled:opacity-40">
              <ShoppingCart className="w-4 h-4" />
            </button>
          </div>
        </div>
      </Link>
    </motion.div>
  )
}
