import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { CreditCard, Truck, Wallet, Lock, CheckCircle } from 'lucide-react'
import { api } from '../api/client'
import { useCartStore, useToastStore } from '../store'
import Spinner, { EmptyState } from '../components/Spinner'
import Breadcrumbs from '../components/Breadcrumbs'
import { formatPrice } from '../lib/utils'
import { ShoppingBag } from 'lucide-react'

export default function Checkout() {
  const navigate = useNavigate()
  const qc = useQueryClient()
  const toast = useToastStore((s) => s.push)
  const { items } = useCartStore()
  const [form, setForm] = useState({
    name: '', email: '', phone: '', address: '', city: '', state: '', zip: '', country: 'India',
  })
  const [paymentMethod, setPaymentMethod] = useState('cod')
  const [submitting, setSubmitting] = useState(false)

  const { data: productsData, isLoading } = useQuery({ queryKey: ['products', { limit: 100 }], queryFn: () => api.getProducts({ limit: 100 }) })
  const cartItems = items.map((i) => ({ ...i, product: productsData?.data?.find((x) => x._id === i.product) })).filter((i) => i.product)

  const subtotal = cartItems.reduce((s, i) => s + i.product.price * i.qty, 0)
  const shipping = subtotal > 500 ? 0 : 10
  const tax = +(subtotal * 0.05).toFixed(2)
  const total = +(subtotal + shipping + tax).toFixed(2)

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))

  const placeOrder = async (e) => {
    e.preventDefault()
    if (!form.name || !form.phone || !form.address || !form.city || !form.zip) { toast('Please fill all required fields', 'error'); return }
    setSubmitting(true)
    try {
      const order = await api.createOrder({ shipping: form, paymentMethod })
      qc.invalidateQueries({ queryKey: ['orders'] })
      qc.invalidateQueries({ queryKey: ['cart'] })
      navigate(`/order-confirmation/${order._id}`)
    } catch (err) { toast(err.message, 'error'); setSubmitting(false) }
  }

  if (isLoading) return <Spinner />
  if (cartItems.length === 0) return (
    <div className="container-app py-8">
      <Breadcrumbs items={[{ label: 'Checkout' }]} />
      <EmptyState icon={ShoppingBag} title="Your cart is empty" message="Add some products before checking out." actionLabel="Shop now" actionTo="/shop" />
    </div>
  )

  return (
    <div className="container-app py-8">
      <Breadcrumbs items={[{ label: 'Cart', to: '/cart' }, { label: 'Checkout' }]} />
      <h1 className="section-title mb-6">Checkout</h1>

      <form onSubmit={placeOrder} className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {/* Shipping */}
          <motion.section initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="card p-6">
            <div className="flex items-center gap-2 mb-4"><Truck className="w-5 h-5 text-primary-500" /><h2 className="font-bold">Shipping details</h2></div>
            <div className="grid sm:grid-cols-2 gap-4">
              <Field label="Full name" value={form.name} onChange={(v) => set('name', v)} required />
              <Field label="Phone" value={form.phone} onChange={(v) => set('phone', v)} required />
              <Field label="Email" value={form.email} onChange={(v) => set('email', v)} type="email" className="sm:col-span-2" />
              <Field label="Address" value={form.address} onChange={(v) => set('address', v)} required className="sm:col-span-2" />
              <Field label="City" value={form.city} onChange={(v) => set('city', v)} required />
              <Field label="State / Province" value={form.state} onChange={(v) => set('state', v)} />
              <Field label="ZIP / Postal" value={form.zip} onChange={(v) => set('zip', v)} required />
              <Field label="Country" value={form.country} onChange={(v) => set('country', v)} />
            </div>
          </motion.section>

          {/* Payment */}
          <motion.section initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="card p-6">
            <div className="flex items-center gap-2 mb-4"><CreditCard className="w-5 h-5 text-primary-500" /><h2 className="font-bold">Payment method</h2></div>
            <div className="space-y-3">
              <PaymentOption icon={CreditCard} label="Credit / Debit Card" desc="Pay securely with Stripe" value="card" selected={paymentMethod} onSelect={setPaymentMethod} />
              <PaymentOption icon={Wallet} label="Cash on Delivery" desc="Pay when you receive your order" value="cod" selected={paymentMethod} onSelect={setPaymentMethod} />
            </div>
            {paymentMethod === 'card' && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="grid sm:grid-cols-2 gap-4 mt-4">
                <Field label="Card number" value="" onChange={() => {}} placeholder="4242 4242 4242 4242" className="sm:col-span-2" />
                <Field label="Expiry" value="" onChange={() => {}} placeholder="MM / YY" />
                <Field label="CVC" value="" onChange={() => {}} placeholder="123" />
                <p className="text-xs text-ink-400 sm:col-span-2 flex items-center gap-1.5"><Lock className="w-3 h-3" /> This is a demo — no real payment is processed. Stripe is ready to be wired in.</p>
              </motion.div>
            )}
          </motion.section>
        </div>

        {/* Summary */}
        <div className="card p-6 h-fit sticky top-24">
          <h2 className="font-bold text-lg mb-4">Order summary</h2>
          <div className="space-y-3 mb-4 max-h-60 overflow-y-auto">
            {cartItems.map((i) => (
              <div key={i.product._id} className="flex gap-3">
                <div className="w-14 h-14 rounded-xl overflow-hidden bg-ink-100 shrink-0">
                  <img src={i.product.images[0]} alt="" className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium line-clamp-1">{i.product.name}</p>
                  <p className="text-xs text-ink-400">Qty {i.qty} × {formatPrice(i.product.price)}</p>
                </div>
                <p className="text-sm font-semibold">{formatPrice(i.product.price * i.qty)}</p>
              </div>
            ))}
          </div>
          <div className="space-y-2 text-sm border-t border-ink-100 pt-4">
            <div className="flex justify-between"><span className="text-ink-500">Subtotal</span><span className="font-semibold">{formatPrice(subtotal)}</span></div>
            <div className="flex justify-between"><span className="text-ink-500">Shipping</span><span className="font-semibold">{shipping === 0 ? 'Free' : formatPrice(shipping)}</span></div>
            <div className="flex justify-between"><span className="text-ink-500">Tax</span><span className="font-semibold">{formatPrice(tax)}</span></div>
            <div className="border-t border-ink-100 pt-3 flex justify-between text-base"><span className="font-bold">Total</span><span className="font-bold text-primary-600">{formatPrice(total)}</span></div>
          </div>
          <button type="submit" disabled={submitting} className="btn-primary w-full mt-5">
            {submitting ? <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" /> : <><CheckCircle className="w-4 h-4" /> Place order</>}
          </button>
          <p className="text-xs text-ink-400 text-center mt-3 flex items-center justify-center gap-1.5"><Lock className="w-3 h-3" /> Secure checkout</p>
        </div>
      </form>
    </div>
  )
}

function Field({ label, value, onChange, type = 'text', required, placeholder, className = '' }) {
  return (
    <div className={className}>
      <label className="text-sm font-medium text-ink-700 block mb-1.5">{label}{required && <span className="text-primary-500"> *</span>}</label>
      <input type={type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} required={required} className="input" />
    </div>
  )
}
function PaymentOption({ icon: Icon, label, desc, value, selected, onSelect }) {
  return (
    <button type="button" onClick={() => onSelect(value)} className={`w-full flex items-center gap-3 p-4 rounded-2xl border-2 transition-all text-left ${selected ? 'border-primary-500 bg-primary-50' : 'border-ink-200 hover:border-ink-300'}`}>
      <Icon className={`w-5 h-5 ${selected ? 'text-primary-600' : 'text-ink-400'}`} />
      <div className="flex-1">
        <p className="font-semibold text-sm">{label}</p>
        <p className="text-xs text-ink-400">{desc}</p>
      </div>
      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${selected ? 'border-primary-500' : 'border-ink-300'}`}>
        {selected && <div className="w-2.5 h-2.5 rounded-full bg-primary-500" />}
      </div>
    </button>
  )
}
