import Cart from '../models/Cart.js'
import Product from '../models/Product.js'

export const getCart = async (req, res) => {
  let cart = await Cart.findOne({ user: req.user._id }).populate('items.product')
  if (!cart) cart = await Cart.create({ user: req.user._id, items: [] })
  res.json({ success: true, data: cart.items })
}

export const addToCart = async (req, res) => {
  const { productId, qty = 1 } = req.body
  const product = await Product.findById(productId)
  if (!product) return res.status(404).json({ success: false, message: 'Product not found' })
  let cart = await Cart.findOne({ user: req.user._id })
  if (!cart) cart = await Cart.create({ user: req.user._id, items: [] })
  const existing = cart.items.find((i) => i.product.toString() === productId)
  if (existing) existing.qty += qty
  else cart.items.push({ product: productId, qty })
  await cart.save()
  res.json({ success: true, data: cart.items })
}

export const updateCartItem = async (req, res) => {
  const { productId, qty } = req.body
  const cart = await Cart.findOne({ user: req.user._id })
  if (!cart) return res.json({ success: true, data: [] })
  const item = cart.items.find((i) => i.product.toString() === productId)
  if (item) item.qty = Math.max(1, qty)
  await cart.save()
  res.json({ success: true, data: cart.items })
}

export const removeFromCart = async (req, res) => {
  const { productId } = req.params
  const cart = await Cart.findOne({ user: req.user._id })
  if (!cart) return res.json({ success: true, data: [] })
  cart.items = cart.items.filter((i) => i.product.toString() !== productId)
  await cart.save()
  res.json({ success: true, data: cart.items })
}

export const clearCart = async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id })
  if (cart) { cart.items = []; await cart.save() }
  res.json({ success: true, message: 'Cart cleared' })
}
