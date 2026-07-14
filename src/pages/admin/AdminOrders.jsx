import { useQuery, useQueryClient } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { ShoppingCart } from 'lucide-react'
import { api } from '../../api/client'
import { useToastStore } from '../../store'
import Spinner from '../../components/Spinner'
import { formatPrice, formatDate, formatDateTime, orderStatusColor, paymentStatusColor, ORDER_STATUSES } from '../../lib/utils'

export default function AdminOrders() {
  const qc = useQueryClient()
  const toast = useToastStore((s) => s.push)

  const { data: orders, isLoading } = useQuery({ queryKey: ['adminOrders'], queryFn: api.adminListOrders })

  const updateStatus = async (id, status) => {
    try { await api.adminUpdateOrder(id, { status }); toast('Order status updated', 'success'); qc.invalidateQueries({ queryKey: ['adminOrders'] }) }
    catch (err) { toast(err.message, 'error') }
  }

  if (isLoading) return <Spinner />

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display text-3xl font-bold">Orders</h1>
        <p className="text-ink-500 mt-1">{orders?.length || 0} total orders</p>
      </div>

      {orders?.length === 0 ? (
        <div className="card p-12 text-center text-ink-500">
          <ShoppingCart className="w-10 h-10 mx-auto mb-3 text-ink-300" />
          No orders yet.
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-ink-50">
                <tr className="text-left text-ink-500">
                  <th className="px-4 py-3 font-medium">Order</th>
                  <th className="px-4 py-3 font-medium">Date</th>
                  <th className="px-4 py-3 font-medium">Items</th>
                  <th className="px-4 py-3 font-medium">Total</th>
                  <th className="px-4 py-3 font-medium">Payment</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {orders?.map((o, i) => (
                  <motion.tr key={o._id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }} className="border-t border-ink-50 hover:bg-ink-50/50">
                    <td className="px-4 py-3 font-mono text-xs">{o._id.slice(-8).toUpperCase()}</td>
                    <td className="px-4 py-3 text-ink-500">{formatDate(o.createdAt)}</td>
                    <td className="px-4 py-3">{o.items.reduce((s, i) => s + i.qty, 0)}</td>
                    <td className="px-4 py-3 font-semibold">{formatPrice(o.total)}</td>
                    <td className="px-4 py-3"><span className={`badge capitalize ${paymentStatusColor[o.paymentStatus]}`}>{o.paymentStatus}</span></td>
                    <td className="px-4 py-3">
                      <select value={o.status} onChange={(e) => updateStatus(o._id, e.target.value)}
                        className={`text-xs font-semibold rounded-full px-3 py-1 border-0 cursor-pointer capitalize ${orderStatusColor[o.status]}`}>
                        {ORDER_STATUSES.map((s) => <option key={s} value={s} className="bg-white text-ink-900">{s}</option>)}
                      </select>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
