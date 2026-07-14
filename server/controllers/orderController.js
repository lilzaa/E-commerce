import Order from '../models/Order.js'
import Product from '../models/Product.js'
import Cart from '../models/Cart.js'
import { sendEmail } from '../utils/email.js'

export const createOrder = async (req, res) => {
  const { shipping, paymentMethod = 'cod' } = req.body
  const cart = await Cart.findOne({ user: req.user._id }).populate('items.product')
  if (!cart || cart.items.length === 0) return res.status(400).json({ success: false, message: 'Cart is empty' })

  const items = cart.items.map((i) => ({
    product: i.product._id, name: i.product.name, price: i.product.price, qty: i.qty, image: i.product.images[0],
  }))
  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0)
  const shippingCost = subtotal > 500 ? 0 : 10
  const tax = +(subtotal * 0.05).toFixed(2)
  const total = +(subtotal + shippingCost + tax).toFixed(2)

  const order = await Order.create({
    user: req.user._id, items, shipping, paymentMethod,
    paymentStatus: paymentMethod === 'card' ? 'paid' : 'pending',
    subtotal, shippingCost, tax, total,
  })

  // Decrement stock + increment sold
  for (const item of items) {
    await Product.findByIdAndUpdate(item.product, { $inc: { stock: -item.qty, sold: item.qty } })
  }
  // Clear cart
  cart.items = []
  await cart.save()

  // Send confirmation email (non-blocking)
  try {
    await sendEmail({
      to: req.user.email,
      subject: `Order confirmed — ${order._id}`,
      text: `Thanks for your order! Total: $${order.total}. We'll notify you when it ships.`,
      html: `<h2>Order confirmed!</h2><p>Order ID: ${order._id}</p><p>Total: $${order.total}</p>`,
    })
  } catch (e) { console.warn('Email send failed (non-blocking):', e.message) }

  res.status(201).json({ success: true, data: order })
}

export const getMyOrders = async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort('-createdAt')
  res.json({ success: true, data: orders })
}

export const getOrder = async (req, res) => {
  const order = await Order.findById(req.params.id)
  if (!order) return res.status(404).json({ success: false, message: 'Order not found' })
  if (order.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Forbidden' })
  }
  res.json({ success: true, data: order })
}
