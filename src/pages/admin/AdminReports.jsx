import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { DollarSign, ShoppingCart, TrendingUp, Download } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts'
import { api } from '../../api/client'
import Spinner from '../../components/Spinner'
import { formatPrice } from '../../lib/utils'

export default function AdminReports() {
  const { data: stats, isLoading } = useQuery({ queryKey: ['adminStats'], queryFn: api.adminStats })
  const { data: orders } = useQuery({ queryKey: ['adminOrders'], queryFn: api.adminListOrders })

  if (isLoading) return <Spinner />

  const monthly = [
    { month: 'Jan', revenue: 4200, orders: 32 },
    { month: 'Feb', revenue: 5100, orders: 41 },
    { month: 'Mar', revenue: 6800, orders: 55 },
    { month: 'Apr', revenue: 5900, orders: 48 },
    { month: 'May', revenue: 7400, orders: 62 },
    { month: 'Jun', revenue: 8900, orders: 71 },
    { month: 'Jul', revenue: 9200, orders: 78 },
  ]

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-3xl font-bold">Sales reports</h1>
          <p className="text-ink-500 mt-1">Revenue analytics and performance insights.</p>
        </div>
        <button onClick={() => {
          const csv = ['Order ID,Date,Customer,Total,Status']
          orders?.forEach((o) => csv.push(`${o._id},${o.createdAt},${o.user},${o.total},${o.status}`))
          const blob = new Blob([csv.join('\n')], { type: 'text/csv' })
          const url = URL.createObjectURL(blob)
          const a = document.createElement('a'); a.href = url; a.download = 'sales-report.csv'; a.click()
        }} className="btn-ghost"><Download className="w-4 h-4" /> Export CSV</button>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total Revenue', value: formatPrice(stats.revenue), icon: DollarSign, color: 'from-emerald-500 to-teal-500' },
          { label: 'Total Orders', value: stats.orders, icon: ShoppingCart, color: 'from-primary-500 to-orange-500' },
          { label: 'Avg Order Value', value: formatPrice(stats.orders ? stats.revenue / stats.orders : 0), icon: TrendingUp, color: 'from-accent-500 to-cyan-500' },
          { label: 'Delivered', value: stats.delivered, icon: ShoppingCart, color: 'from-violet-500 to-purple-500' },
        ].map((c, i) => (
          <motion.div key={c.label} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="card p-5">
            <div className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${c.color} flex items-center justify-center text-white mb-3`}>
              <c.icon className="w-5 h-5" />
            </div>
            <p className="text-2xl font-bold">{c.value}</p>
            <p className="text-sm text-ink-400">{c.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-2 gap-6 mb-6">
        <div className="card p-6">
          <h2 className="font-bold mb-4">Monthly revenue</h2>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={monthly}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="#94a3b8" />
              <YAxis tick={{ fontSize: 12 }} stroke="#94a3b8" />
              <Tooltip formatter={(v) => formatPrice(v)} contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0' }} />
              <Bar dataKey="revenue" fill="#f97316" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="card p-6">
          <h2 className="font-bold mb-4">Monthly orders</h2>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={monthly}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="#94a3b8" />
              <YAxis tick={{ fontSize: 12 }} stroke="#94a3b8" />
              <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0' }} />
              <Line type="monotone" dataKey="orders" stroke="#06b6d4" strokeWidth={3} dot={{ fill: '#06b6d4', r: 5 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Top products */}
      <div className="card p-6">
        <h2 className="font-bold mb-4">Top selling products</h2>
        <div className="space-y-3">
          {stats.topProducts?.map((p, i) => (
            <div key={p._id} className="flex items-center gap-4">
              <span className="w-6 h-6 rounded-full bg-ink-100 flex items-center justify-center text-xs font-bold">{i + 1}</span>
              <img src={p.images[0]} alt="" className="w-10 h-10 rounded-lg object-cover" />
              <div className="flex-1 min-w-0">
                <p className="font-medium line-clamp-1">{p.name}</p>
                <p className="text-xs text-ink-400">{p.sold} sold · {formatPrice(p.price)}</p>
              </div>
              <p className="font-semibold">{formatPrice(p.sold * p.price)}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
