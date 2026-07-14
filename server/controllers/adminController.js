import User from '../models/User.js'
import Order from '../models/Order.js'
import Product from '../models/Product.js'
import Category from '../models/Category.js'

export const getStats = async (req, res) => {
  const [orders, products, users, categories] = await Promise.all([
    Order.find(), Product.find(), User.countDocuments(), Category.find(),
  ])
  const revenue = orders.filter((o) => o.paymentStatus === 'paid').reduce((s, o) => s + o.total, 0)
  const byStatus = (s) => orders.filter((o) => o.status === s).length
  const lowStock = products.filter((p) => p.stock < 15)

  const salesByCategory = await Promise.all(categories.map(async (c) => {
    const prods = products.filter((p) => p.category.toString() === c._id.toString())
    return {
      name: c.name,
      sales: prods.reduce((s, p) => s + p.sold, 0),
      revenue: prods.reduce((s, p) => s + p.sold * p.price, 0),
    }
  }))

  const revenueTrend = []
  for (let i = 6; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i); d.setHours(0, 0, 0, 0)
    const next = new Date(d); next.setDate(next.getDate() + 1)
    const label = d.toLocaleDateString('en-US', { weekday: 'short' })
    const rev = orders.filter((o) => o.paymentStatus === 'paid' && o.createdAt >= d && o.createdAt < next).reduce((s, o) => s + o.total, 0)
    revenueTrend.push({ day: label, revenue: +rev.toFixed(2) })
  }

  res.json({
    success: true,
    revenue: +revenue.toFixed(2),
    orders: orders.length,
    products: products.length,
    users,
    pending: byStatus('pending'),
    processing: byStatus('processing'),
    shipped: byStatus('shipped'),
    delivered: byStatus('delivered'),
    lowStock,
    topProducts: [...products].sort((a, b) => b.sold - a.sold).slice(0, 5),
    recentOrders: [...orders].sort((a, b) => b.createdAt - a.createdAt).slice(0, 5),
    salesByCategory,
    revenueTrend,
  })
}

export const listUsers = async (req, res) => {
  const users = await User.find().sort('-createdAt')
  res.json({ success: true, data: users.map((u) => u.toSafeJSON()) })
}

export const updateUser = async (req, res) => {
  const { name, email, role } = req.body
  const user = await User.findById(req.params.id)
  if (!user) return res.status(404).json({ success: false, message: 'User not found' })
  if (name) user.name = name
  if (email) user.email = email
  if (role) user.role = role
  await user.save()
  res.json({ success: true, data: user.toSafeJSON() })
}

export const deleteUser = async (req, res) => {
  const user = await User.findByIdAndDelete(req.params.id)
  if (!user) return res.status(404).json({ success: false, message: 'User not found' })
  res.json({ success: true, message: 'User deleted' })
}

export const listOrders = async (req, res) => {
  const orders = await Order.find().sort('-createdAt').populate('user', 'name email')
  res.json({ success: true, data: orders })
}

export const updateOrder = async (req, res) => {
  const { status, paymentStatus } = req.body
  const order = await Order.findById(req.params.id)
  if (!order) return res.status(404).json({ success: false, message: 'Order not found' })
  if (status) order.status = status
  if (paymentStatus) order.paymentStatus = paymentStatus
  await order.save()
  res.json({ success: true, data: order })
}
