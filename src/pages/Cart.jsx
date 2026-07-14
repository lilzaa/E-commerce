import { Link, useNavigate } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { motion, AnimatePresence } from 'framer-motion'
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react'
import { api } from '../api/client'
import { useCartStore, useToastStore } from '../store'
import Spinner, { EmptyState } from '../components/Spinner'
import Breadcrumbs from '../components/Breadcrumbs'
import { formatPrice } from '../lib/utils'

export default function Cart() {
  const navigate = useNavigate()
  const qc = useQueryClient()
  const { items, fetch, updateQty, remove } = useCartStore()
  const toast = useToastStore((s) => s.push)
  const { data: productsData, isLoading } = useQuery({ queryKey: ['products', { limit: 100 }], queryFn: () => api.getProducts({ limit: 100 }) })

  const cartItems = items.map((i) => {
    const p = productsData?.data?.find((x) => x._id === i.product)
    return { ...i, product: p }
  }).filter((i) => i.product)

  const subtotal = cartItems.reduce((s, i) => s + i.product.price * i.qty, 0)
  const shipping = subtotal > 500 ? 0 : (subtotal > 0 ? 10 : 0)
  const tax = +(subtotal * 0.05).toFixed(2)
  const total = +(subtotal + shipping + tax).toFixed(2)

  const handleQty = async (productId, qty) => { await updateQty(productId, qty); qc.invalidateQueries({ queryKey: ['cart'] }) }
  const handleRemove = async (productId) => { await remove(productId); toast('Item removed', 'success') }

  if (isLoading) return <Spinner />
  if (cartItems.length === 0) return (
    <div className="container-app py-8">
      <Breadcrumbs items={[{ label: 'Cart' }]} />
      <EmptyState icon={ShoppingBag} title="Your cart is empty" message="Looks like you haven't added anything yet. Let's fix that!" actionLabel="Start shopping" actionTo="/shop" />
    </div>
  )

  return (
    <div className="container-app py-8">
      <Breadcrumbs items={[{ label: 'Cart' }]} />
      <h1 className="section-title mb-6">Shopping cart</h1>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-3">
          <AnimatePresence>
            {cartItems.map((item) => (
              <motion.div key={item.product._id} layout initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -40 }}
                className="card p-4 flex gap-4">
                <Link to={`/product/${item.product.slug}`} className="w-24 h-24 rounded-2xl overflow-hidden bg-ink-100 shrink-0">
                  <img src={item.product.images[0]} alt={item.product.name} className="w-full h-full object-cover" />
                </Link>
                <div className="flex-1 min-w-0">
                  <Link to={`/product/${item.product.slug}`} className="font-semibold hover:text-primary-600 line-clamp-1">{item.product.name}</Link>
                  <p className="text-sm text-ink-400">{item.product.brand}</p>
                  <p className="text-primary-600 font-bold mt-1">{formatPrice(item.product.price)}</p>
                </div>
                <div className="flex flex-col items-end justify-between">
                  <button onClick={() => handleRemove(item.product._id)} className="text-ink-400 hover:text-rose-500 transition-colors p-1"><Trash2 className="w-4 h-4" /></button>
                  <div className="flex items-center border border-ink-200 rounded-full">
                    <button onClick={() => handleQty(item.product._id, item.qty - 1)} className="w-8 h-8 flex items-center justify-center hover:bg-ink-50 rounded-l-full"><Minus className="w-3.5 h-3.5" /></button>
                    <span className="w-8 text-center text-sm font-semibold">{item.qty}</span>
                    <button onClick={() => handleQty(item.product._id, item.qty + 1)} className="w-8 h-8 flex items-center justify-center hover:bg-ink-50 rounded-r-full"><Plus className="w-3.5 h-3.5" /></button>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        <div className="card p-6 h-fit sticky top-24">
          <h2 className="font-bold text-lg mb-4">Order summary</h2>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-ink-500">Subtotal</span><span className="font-semibold">{formatPrice(subtotal)}</span></div>
            <div className="flex justify-between"><span className="text-ink-500">Shipping</span><span className="font-semibold">{shipping === 0 ? 'Free' : formatPrice(shipping)}</span></div>
            <div className="flex justify-between"><span className="text-ink-500">Tax (5%)</span><span className="font-semibold">{formatPrice(tax)}</span></div>
            <div className="border-t border-ink-100 pt-3 mt-3 flex justify-between text-base"><span className="font-bold">Total</span><span className="font-bold text-primary-600">{formatPrice(total)}</span></div>
          </div>
          {subtotal < 500 && <p className="text-xs text-ink-400 mt-3">Add {formatPrice(500 - subtotal)} more for free shipping!</p>}
          <button onClick={() => navigate('/checkout')} className="btn-primary w-full mt-5">Checkout <ArrowRight className="w-4 h-4" /></button>
          <Link to="/shop" className="btn-ghost w-full mt-2">Continue shopping</Link>
        </div>
      </div>
    </div>
  )
}
