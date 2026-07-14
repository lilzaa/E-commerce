import { useParams, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { CheckCircle, Package, Mail, ArrowRight } from 'lucide-react'
import { api } from '../api/client'
import Spinner from '../components/Spinner'
import { formatPrice, formatDate } from '../lib/utils'

export default function OrderConfirmation() {
  const { id } = useParams()
  const { data: order, isLoading } = useQuery({ queryKey: ['order', id], queryFn: () => api.getOrder(id) })

  if (isLoading) return <Spinner />
  if (!order) return <div className="container-app py-20 text-center text-ink-500">Order not found.</div>

  return (
    <div className="container-app py-12 max-w-2xl">
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="card p-8 text-center">
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.2, type: 'spring' }} className="w-20 h-20 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-5">
          <CheckCircle className="w-10 h-10 text-emerald-600" />
        </motion.div>
        <h1 className="font-display text-3xl font-bold">Order confirmed!</h1>
        <p className="text-ink-500 mt-2">Thank you for your purchase. We've received your order and are getting it ready.</p>

        <div className="flex items-center justify-center gap-2 mt-4 text-sm text-ink-500">
          <Mail className="w-4 h-4" /> A confirmation email has been sent (demo).
        </div>

        <div className="bg-ink-50 rounded-2xl p-5 mt-6 text-left">
          <div className="flex justify-between text-sm mb-2"><span className="text-ink-500">Order number</span><span className="font-mono font-semibold">{order._id}</span></div>
          <div className="flex justify-between text-sm mb-2"><span className="text-ink-500">Date</span><span className="font-semibold">{formatDate(order.createdAt)}</span></div>
          <div className="flex justify-between text-sm mb-2"><span className="text-ink-500">Payment</span><span className="font-semibold capitalize">{order.paymentMethod} · {order.paymentStatus}</span></div>
          <div className="flex justify-between text-sm mb-2"><span className="text-ink-500">Status</span><span className="font-semibold capitalize">{order.status}</span></div>
          <div className="flex justify-between text-sm mb-2"><span className="text-ink-500">Items</span><span className="font-semibold">{order.items.reduce((s, i) => s + i.qty, 0)}</span></div>
          <div className="flex justify-between text-base font-bold pt-2 border-t border-ink-200"><span>Total</span><span className="text-primary-600">{formatPrice(order.total)}</span></div>
        </div>

        <div className="flex gap-3 mt-6 justify-center">
          <Link to="/orders" className="btn-primary"><Package className="w-4 h-4" /> Track order</Link>
          <Link to="/shop" className="btn-ghost">Continue shopping <ArrowRight className="w-4 h-4" /></Link>
        </div>
      </motion.div>
    </div>
  )
}
