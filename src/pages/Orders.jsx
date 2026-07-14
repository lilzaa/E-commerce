import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { Package, ChevronRight } from 'lucide-react'
import { api } from '../api/client'
import Spinner, { EmptyState } from '../components/Spinner'
import Breadcrumbs from '../components/Breadcrumbs'
import { formatPrice, formatDate, orderStatusColor } from '../lib/utils'

export default function Orders() {
  const { data: orders, isLoading } = useQuery({ queryKey: ['myOrders'], queryFn: api.getMyOrders })

  return (
    <div className="container-app py-8">
      <Breadcrumbs items={[{ label: 'Orders' }]} />
      <h1 className="section-title mb-6">Order history</h1>

      {isLoading ? <Spinner /> : orders?.length === 0 ? (
        <EmptyState icon={Package} title="No orders yet" message="When you place an order, it will appear here." actionLabel="Start shopping" actionTo="/shop" />
      ) : (
        <div className="space-y-4">
          {orders?.map((o, i) => (
            <motion.div key={o._id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
              <Link to={`/orders/${o._id}`} className="card p-5 hover:shadow-glow transition-all block group">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-4">
                    <div className="flex -space-x-3">
                      {o.items.slice(0, 3).map((it, idx) => (
                        <div key={idx} className="w-12 h-12 rounded-xl overflow-hidden ring-2 ring-white bg-ink-100">
                          <img src={it.image} alt="" className="w-full h-full object-cover" />
                        </div>
                      ))}
                    </div>
                    <div>
                      <p className="font-semibold text-ink-900">Order {o._id.slice(-8).toUpperCase()}</p>
                      <p className="text-sm text-ink-400">{formatDate(o.createdAt)} · {o.items.reduce((s, i) => s + i.qty, 0)} items</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className={`badge capitalize ${orderStatusColor[o.status]}`}>{o.status}</span>
                    <span className="font-bold text-ink-900">{formatPrice(o.total)}</span>
                    <ChevronRight className="w-5 h-5 text-ink-300 group-hover:text-primary-500 group-hover:translate-x-1 transition-all" />
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  )
}
