import { useQuery, useQueryClient } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { DollarSign, ShoppingCart, Package, Users, TrendingUp, AlertTriangle, ArrowUpRight, ArrowDownRight } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, PieChart, Pie, Cell, Legend } from 'recharts'
import { api } from '../../api/client'
import Spinner from '../../components/Spinner'
import { formatPrice, formatDate, orderStatusColor } from '../../lib/utils'

const PIE_COLORS = ['#f97316', '#06b6d4', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444']

export default function AdminDashboard() {
  const qc = useQueryClient()
  const { data: stats, isLoading } = useQuery({ queryKey: ['adminStats'], queryFn: api.adminStats })

  if (isLoading) return <Spinner />
  if (!stats) return null

  const cards = [
    { label: 'Total Revenue', value: formatPrice(stats.revenue), icon: DollarSign, color: 'from-emerald-500 to-teal-500', trend: '+12.5%' },
    { label: 'Orders', value: stats.orders, icon: ShoppingCart, color: 'from-primary-500 to-orange-500', trend: '+8.2%' },
    { label: 'Products', value: stats.products, icon: Package, color: 'from-accent-500 to-cyan-500', trend: '+3.1%' },
    { label: 'Users', value: stats.users, icon: Users, color: 'from-violet-500 to-purple-500', trend: '+15.7%' },
  ]

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold">Dashboard</h1>
        <p className="text-ink-500 mt-1">Welcome back — here's what's happening with your store.</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {cards.map((c, i) => (
          <motion.div key={c.label} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="card p-5">
            <div className="flex items-start justify-between">
              <div className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${c.color} flex items-center justify-center text-white`}>
                <c.icon className="w-5 h-5" />
              </div>
              <span className="text-xs font-semibold text-emerald-600 flex items-center gap-0.5"><ArrowUpRight className="w-3 h-3" />{c.trend}</span>
            </div>
            <p className="text-2xl font-bold mt-3">{c.value}</p>
            <p className="text-sm text-ink-400">{c.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-3 gap-6 mb-8">
        {/* Revenue trend */}
        <div className="lg:col-span-2 card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold">Revenue (last 7 days)</h2>
            <TrendingUp className="w-5 h-5 text-emerald-500" />
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={stats.revenueTrend}>
              <defs>
                <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f97316" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#f97316" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="day" tick={{ fontSize: 12 }} stroke="#94a3b8" />
              <YAxis tick={{ fontSize: 12 }} stroke="#94a3b8" />
              <Tooltip formatter={(v) => formatPrice(v)} contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0' }} />
              <Area type="monotone" dataKey="revenue" stroke="#f97316" strokeWidth={2} fill="url(#rev)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Order status pie */}
        <div className="card p-6">
          <h2 className="font-bold mb-4">Order status</h2>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={[
                { name: 'Pending', value: stats.pending },
                { name: 'Processing', value: stats.processing },
                { name: 'Shipped', value: stats.shipped },
                { name: 'Delivered', value: stats.delivered },
              ].filter((d) => d.value > 0)} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3}>
                {PIE_COLORS.map((c, i) => <Cell key={i} fill={c} />)}
              </Pie>
              <Tooltip />
              <Legend wrapperStyle={{ fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Sales by category + low stock */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 card p-6">
          <h2 className="font-bold mb-4">Sales by category</h2>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={stats.salesByCategory}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} stroke="#94a3b8" />
              <YAxis tick={{ fontSize: 12 }} stroke="#94a3b8" />
              <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0' }} />
              <Bar dataKey="sales" fill="#06b6d4" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card p-6">
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle className="w-5 h-5 text-amber-500" />
            <h2 className="font-bold">Low stock alert</h2>
          </div>
          <div className="space-y-3">
            {stats.lowStock.length === 0 ? <p className="text-sm text-ink-400">All products well stocked.</p> : stats.lowStock.map((p) => (
              <div key={p._id} className="flex items-center gap-3">
                <img src={p.images[0]} alt="" className="w-10 h-10 rounded-lg object-cover" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium line-clamp-1">{p.name}</p>
                  <p className="text-xs text-ink-400">{p.stock} left</p>
                </div>
                <span className="badge bg-amber-100 text-amber-700">{p.stock}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent orders */}
      <div className="card p-6 mt-6">
        <h2 className="font-bold mb-4">Recent orders</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-ink-400 border-b border-ink-100">
                <th className="pb-3 font-medium">Order</th>
                <th className="pb-3 font-medium">Date</th>
                <th className="pb-3 font-medium">Items</th>
                <th className="pb-3 font-medium">Total</th>
                <th className="pb-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {stats.recentOrders.map((o) => (
                <tr key={o._id} className="border-b border-ink-50 last:border-0">
                  <td className="py-3 font-mono text-xs">{o._id.slice(-8).toUpperCase()}</td>
                  <td className="py-3 text-ink-500">{formatDate(o.createdAt)}</td>
                  <td className="py-3">{o.items.reduce((s, i) => s + i.qty, 0)}</td>
                  <td className="py-3 font-semibold">{formatPrice(o.total)}</td>
                  <td className="py-3"><span className={`badge capitalize ${orderStatusColor[o.status]}`}>{o.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
