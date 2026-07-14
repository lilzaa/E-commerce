import { useParams, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { CheckCircle, Package, Truck, Clock, Home, MapPin } from 'lucide-react'
import { api } from '../api/client'
import Spinner from '../components/Spinner'
import Breadcrumbs from '../components/Breadcrumbs'
import { formatPrice, formatDateTime, orderStatusColor, paymentStatusColor } from '../lib/utils'

const STEPS = [
  { key: 'pending', label: 'Order placed', icon: Clock },
  { key: 'processing', label: 'Processing', icon: Package },
  { key: 'shipped', label: 'Shipped', icon: Truck },
  { key: 'delivered', label: 'Delivered', icon: Home },
]

export default function OrderDetail() {
  const { id } = useParams()
  const { data: order, isLoading } = useQuery({ queryKey: ['order', id], queryFn: () => api.getOrder(id) })

  if (isLoading) return <Spinner />
  if (!order) return <div className="container-app py-20 text-center text-ink-500">Order not found.</div>

  const currentStep = STEPS.findIndex((s) => s.key === order.status)
  const cancelled = order.status === 'cancelled'

  return (
    <div className="container-app py-8">
      <Breadcrumbs items={[{ label: 'Orders', to: '/orders' }, { label: order._id.slice(-8).toUpperCase() }]} />

      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="section-title">Order {order._id.slice(-8).toUpperCase()}</h1>
          <p className="text-ink-400 text-sm mt-1">Placed on {formatDateTime(order.createdAt)}</p>
        </div>
        <span className={`badge capitalize text-sm ${orderStatusColor[order.status]}`}>{order.status}</span>
      </div>

      {/* Tracking */}
      {!cancelled ? (
        <div className="card p-6 mb-6">
          <h2 className="font-bold mb-6">Order tracking</h2>
          <div className="flex items-center justify-between relative">
            <div className="absolute top-6 left-6 right-6 h-1 bg-ink-100 rounded-full" />
            <div className="absolute top-6 left-6 h-1 bg-emerald-500 rounded-full transition-all duration-500" style={{ width: `calc(${(currentStep / (STEPS.length - 1)) * 100}% - 3rem)` }} />
            {STEPS.map((step, i) => {
              const Icon = step.icon
              const done = i <= currentStep
              return (
                <div key={step.key} className="relative flex flex-col items-center gap-2 z-10">
                  <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: i * 0.15 }}
                    className={`w-12 h-12 rounded-full flex items-center justify-center ${done ? 'bg-emerald-500 text-white' : 'bg-ink-100 text-ink-400'}`}>
                    {done ? <CheckCircle className="w-6 h-6" /> : <Icon className="w-5 h-5" />}
                  </motion.div>
                  <span className={`text-xs font-medium ${done ? 'text-ink-900' : 'text-ink-400'}`}>{step.label}</span>
                </div>
              )
            })}
          </div>
        </div>
      ) : (
        <div className="card p-6 mb-6 text-center">
          <p className="text-rose-600 font-semibold">This order was cancelled.</p>
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Items */}
        <div className="lg:col-span-2 card p-6">
          <h2 className="font-bold mb-4">Items ({order.items.length})</h2>
          <div className="space-y-4">
            {order.items.map((it, i) => (
              <div key={i} className="flex gap-4">
                <Link to={`/product/${it.product}`} className="w-16 h-16 rounded-xl overflow-hidden bg-ink-100 shrink-0">
                  <img src={it.image} alt={it.name} className="w-full h-full object-cover" />
                </Link>
                <div className="flex-1">
                  <Link to={`/product/${it.product}`} className="font-medium hover:text-primary-600 line-clamp-1">{it.name}</Link>
                  <p className="text-sm text-ink-400">Qty {it.qty} × {formatPrice(it.price)}</p>
                </div>
                <p className="font-semibold">{formatPrice(it.price * it.qty)}</p>
              </div>
            ))}
          </div>
          <div className="border-t border-ink-100 mt-5 pt-4 space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-ink-500">Subtotal</span><span>{formatPrice(order.subtotal)}</span></div>
            <div className="flex justify-between"><span className="text-ink-500">Shipping</span><span>{order.shippingCost === 0 ? 'Free' : formatPrice(order.shippingCost)}</span></div>
            <div className="flex justify-between"><span className="text-ink-500">Tax</span><span>{formatPrice(order.tax)}</span></div>
            <div className="flex justify-between text-base font-bold pt-2 border-t border-ink-100"><span>Total</span><span className="text-primary-600">{formatPrice(order.total)}</span></div>
          </div>
        </div>

        {/* Shipping + payment */}
        <div className="space-y-6">
          <div className="card p-6">
            <div className="flex items-center gap-2 mb-3"><MapPin className="w-4 h-4 text-primary-500" /><h2 className="font-bold">Shipping address</h2></div>
            <div className="text-sm text-ink-600 space-y-1">
              <p className="font-semibold text-ink-900">{order.shipping.name}</p>
              <p>{order.shipping.address}</p>
              <p>{order.shipping.city}, {order.shipping.state} {order.shipping.zip}</p>
              <p>{order.shipping.country}</p>
              <p className="pt-1">{order.shipping.phone}</p>
            </div>
          </div>
          <div className="card p-6">
            <h2 className="font-bold mb-3">Payment</h2>
            <div className="flex items-center justify-between text-sm">
              <span className="text-ink-500 capitalize">{order.paymentMethod}</span>
              <span className={`badge capitalize ${paymentStatusColor[order.paymentStatus]}`}>{order.paymentStatus}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
