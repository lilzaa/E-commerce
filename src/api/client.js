// Mock API client — mirrors the real Express backend in /server.
// When VITE_API_URL is set, requests proxy to the live backend instead.

import { categories, products, reviewsSeed, usersSeed, ordersSeed } from './seed'

const API_URL = import.meta.env.VITE_API_URL || ''
const TOKEN_KEY = 'noor_token'
const DB_KEY = 'noor_db'

const delay = (ms = 350) => new Promise((r) => setTimeout(r, ms + Math.random() * 150))
const uid = (p = 'id') => `${p}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`

function loadDB() {
  const stored = localStorage.getItem(DB_KEY)
  if (stored) {
    try { return JSON.parse(stored) } catch {}
  }
  const db = {
    users: [...usersSeed],
    categories: [...categories],
    products: [...products],
    reviews: [...reviewsSeed],
    orders: [...ordersSeed],
    carts: {},        // userId -> [{ product, qty }]
    wishlists: {},    // userId -> [productId]
    resetTokens: {},  // token -> { email, expires }
  }
  saveDB(db)
  return db
}
function saveDB(db) { localStorage.setItem(DB_KEY, JSON.stringify(db)) }

// ---- Token helpers ----
export function getToken() { return localStorage.getItem(TOKEN_KEY) }
function setToken(t) { localStorage.setItem(TOKEN_KEY, t) }
function clearToken() { localStorage.removeItem(TOKEN_KEY) }
function decodeToken(t) {
  try { return JSON.parse(atob(t.split('.')[1])) } catch { return null }
}
function makeToken(user) {
  const payload = { sub: user._id, role: user.role, name: user.name, email: user.email, iat: Date.now() }
  return `mock.${btoa(JSON.stringify(payload))}.sig`
}

// ---- Public API ----
export const api = {
  async getProducts(params = {}) {
    await delay()
    const db = loadDB()
    let list = [...db.products]
    if (params.search) {
      const q = params.search.toLowerCase()
      list = list.filter((p) => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q))
    }
    if (params.category) list = list.filter((p) => p.category === params.category)
    if (params.minPrice) list = list.filter((p) => p.price >= +params.minPrice)
    if (params.maxPrice) list = list.filter((p) => p.price <= +params.maxPrice)
    if (params.inStock === 'true') list = list.filter((p) => p.stock > 0)
    if (params.featured === 'true') list = list.filter((p) => p.isFeatured)
    const sort = params.sort || 'popular'
    const sorters = {
      price_asc: (a, b) => a.price - b.price,
      price_desc: (a, b) => b.price - a.price,
      rating: (a, b) => b.rating - a.rating,
      newest: (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
      popular: (a, b) => b.sold - a.sold,
    }
    list.sort(sorters[sort] || sorters.popular)
    const page = +params.page || 1
    const limit = +params.limit || 9
    const total = list.length
    const pages = Math.ceil(total / limit)
    const data = list.slice((page - 1) * limit, page * limit)
    return { data, total, page, pages }
  },

  async getProduct(idOrSlug) {
    await delay()
    const db = loadDB()
    const p = db.products.find((x) => x._id === idOrSlug || x.slug === idOrSlug)
    if (!p) throw new ResponseError(404, 'Product not found')
    const cat = db.categories.find((c) => c._id === p.category)
    const reviews = db.reviews.filter((r) => r.product === p._id)
    return { ...p, categoryDetails: cat, reviews }
  },

  async getRelatedProducts(productId) {
    await delay(200)
    const db = loadDB()
    const p = db.products.find((x) => x._id === productId)
    if (!p) return []
    return db.products.filter((x) => x.category === p.category && x._id !== p._id).slice(0, 4)
  },

  async getCategories() {
    await delay(200)
    const db = loadDB()
    return db.categories
  },

  async getCategory(slug) {
    await delay(200)
    const db = loadDB()
    return db.categories.find((c) => c.slug === slug || c._id === slug)
  },

  // ---- Reviews ----
  async addReview(productId, { rating, comment }) {
    await delay()
    const user = currentUser()
    if (!user) throw new ResponseError(401, 'Please sign in to review')
    const db = loadDB()
    const review = { _id: uid('r'), product: productId, user: user._id, name: user.name, rating: +rating, comment, createdAt: new Date().toISOString() }
    db.reviews.push(review)
    const product = db.products.find((p) => p._id === productId)
    if (product) {
      const all = db.reviews.filter((r) => r.product === productId)
      product.numReviews = all.length
      product.rating = +(all.reduce((s, r) => s + r.rating, 0) / all.length).toFixed(1)
    }
    saveDB(db)
    return review
  },

  // ---- Auth ----
  async register({ name, email, password }) {
    await delay()
    const db = loadDB()
    if (db.users.find((u) => u.email === email)) throw new ResponseError(409, 'Email already registered')
    const user = { _id: uid('u'), name, email, password, role: 'user', avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(email)}`, createdAt: new Date().toISOString() }
    db.users.push(user)
    saveDB(db)
    const token = makeToken(user)
    setToken(token)
    return { token, user: safeUser(user) }
  },

  async login({ email, password }) {
    await delay()
    const db = loadDB()
    const user = db.users.find((u) => u.email === email && u.password === password)
    if (!user) throw new ResponseError(401, 'Invalid email or password')
    const token = makeToken(user)
    setToken(token)
    return { token, user: safeUser(user) }
  },

  logout() { clearToken(); return Promise.resolve() },

  async getMe() {
    await delay(150)
    const user = currentUser()
    if (!user) throw new ResponseError(401, 'Not authenticated')
    return user
  },

  async updateProfile(updates) {
    await delay()
    const user = currentUser()
    if (!user) throw new ResponseError(401, 'Not authenticated')
    const db = loadDB()
    const idx = db.users.findIndex((u) => u._id === user._id)
    if (idx === -1) throw new ResponseError(404, 'User not found')
    db.users[idx] = { ...db.users[idx], ...updates }
    saveDB(db)
    return safeUser(db.users[idx])
  },

  async forgotPassword(email) {
    await delay()
    const db = loadDB()
    const user = db.users.find((u) => u.email === email)
    // Always return success (don't leak which emails exist)
    const token = uid('rst')
    db.resetTokens[token] = { email, expires: Date.now() + 15 * 60 * 1000 }
    saveDB(db)
    return { message: 'Reset link sent', resetToken: token } // token returned for demo only
  },

  async resetPassword({ token, password }) {
    await delay()
    const db = loadDB()
    const entry = db.resetTokens[token]
    if (!entry || entry.expires < Date.now()) throw new ResponseError(400, 'Invalid or expired token')
    const user = db.users.find((u) => u.email === entry.email)
    if (!user) throw new ResponseError(404, 'User not found')
    user.password = password
    delete db.resetTokens[token]
    saveDB(db)
    return { message: 'Password reset successfully' }
  },

  // ---- Cart ----
  async getCart() {
    await delay(150)
    const user = currentUser()
    if (!user) return []
    const db = loadDB()
    return db.carts[user._id] || []
  },

  async addToCart(productId, qty = 1) {
    await delay()
    const user = currentUser()
    if (!user) throw new ResponseError(401, 'Please sign in to add to cart')
    const db = loadDB()
    if (!db.carts[user._id]) db.carts[user._id] = []
    const existing = db.carts[user._id].find((i) => i.product === productId)
    if (existing) existing.qty += qty
    else db.carts[user._id].push({ product: productId, qty })
    saveDB(db)
    return db.carts[user._id]
  },

  async updateCartItem(productId, qty) {
    await delay(150)
    const user = currentUser()
    if (!user) return []
    const db = loadDB()
    if (!db.carts[user._id]) return []
    const item = db.carts[user._id].find((i) => i.product === productId)
    if (item) item.qty = Math.max(1, qty)
    saveDB(db)
    return db.carts[user._id]
  },

  async removeFromCart(productId) {
    await delay(150)
    const user = currentUser()
    if (!user) return []
    const db = loadDB()
    if (!db.carts[user._id]) return []
    db.carts[user._id] = db.carts[user._id].filter((i) => i.product !== productId)
    saveDB(db)
    return db.carts[user._id]
  },

  async clearCart() {
    await delay(100)
    const user = currentUser()
    if (!user) return
    const db = loadDB()
    db.carts[user._id] = []
    saveDB(db)
  },

  // ---- Wishlist ----
  async getWishlist() {
    await delay(150)
    const user = currentUser()
    if (!user) return []
    const db = loadDB()
    return db.wishlists[user._id] || []
  },

  async toggleWishlist(productId) {
    await delay()
    const user = currentUser()
    if (!user) throw new ResponseError(401, 'Please sign in to use wishlist')
    const db = loadDB()
    if (!db.wishlists[user._id]) db.wishlists[user._id] = []
    const idx = db.wishlists[user._id].indexOf(productId)
    if (idx === -1) db.wishlists[user._id].push(productId)
    else db.wishlists[user._id].splice(idx, 1)
    saveDB(db)
    return db.wishlists[user._id]
  },

  // ---- Orders ----
  async createOrder(orderData) {
    await delay()
    const user = currentUser()
    if (!user) throw new ResponseError(401, 'Please sign in to place an order')
    const db = loadDB()
    const cart = db.carts[user._id] || []
    if (cart.length === 0) throw new ResponseError(400, 'Cart is empty')
    const items = cart.map((i) => {
      const p = db.products.find((x) => x._id === i.product)
      return { product: i.product, name: p.name, price: p.price, qty: i.qty, image: p.images[0] }
    })
    const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0)
    const shippingCost = subtotal > 500 ? 0 : 10
    const tax = +(subtotal * 0.05).toFixed(2)
    const total = +(subtotal + shippingCost + tax).toFixed(2)
    const order = {
      _id: uid('o'),
      user: user._id,
      items,
      shipping: orderData.shipping,
      paymentMethod: orderData.paymentMethod || 'cod',
      paymentStatus: orderData.paymentMethod === 'card' ? 'paid' : 'pending',
      subtotal, shippingCost, tax, total,
      status: 'pending',
      createdAt: new Date().toISOString(),
    }
    db.orders.push(order)
    // decrement stock
    items.forEach((i) => {
      const p = db.products.find((x) => x._id === i.product)
      if (p) { p.stock = Math.max(0, p.stock - i.qty); p.sold += i.qty }
    })
    db.carts[user._id] = []
    saveDB(db)
    return order
  },

  async getMyOrders() {
    await delay()
    const user = currentUser()
    if (!user) return []
    const db = loadDB()
    return db.orders.filter((o) => o.user === user._id).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  },

  async getOrder(id) {
    await delay()
    const user = currentUser()
    if (!user) throw new ResponseError(401, 'Not authenticated')
    const db = loadDB()
    const order = db.orders.find((o) => o._id === id)
    if (!order) throw new ResponseError(404, 'Order not found')
    if (order.user !== user._id && user.role !== 'admin') throw new ResponseError(403, 'Forbidden')
    return order
  },

  // ---- Admin ----
  async adminStats() {
    await delay()
    requireAdmin()
    const db = loadDB()
    const revenue = db.orders.filter((o) => o.paymentStatus === 'paid').reduce((s, o) => s + o.total, 0)
    const pending = db.orders.filter((o) => o.status === 'pending').length
    const processing = db.orders.filter((o) => o.status === 'processing').length
    const shipped = db.orders.filter((o) => o.status === 'shipped').length
    const delivered = db.orders.filter((o) => o.status === 'delivered').length
    const lowStock = db.products.filter((p) => p.stock < 15)
    return {
      revenue: +revenue.toFixed(2),
      orders: db.orders.length,
      products: db.products.length,
      users: db.users.length,
      pending, processing, shipped, delivered,
      lowStock,
      topProducts: [...db.products].sort((a, b) => b.sold - a.sold).slice(0, 5),
      recentOrders: [...db.orders].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5),
      salesByCategory: db.categories.map((c) => ({
        name: c.name,
        sales: db.products.filter((p) => p.category === c._id).reduce((s, p) => s + p.sold, 0),
        revenue: db.products.filter((p) => p.category === c._id).reduce((s, p) => s + p.sold * p.price, 0),
      })),
      // last 7 days revenue
      revenueTrend: last7Days(db.orders),
    }
  },

  async adminListUsers() {
    await delay()
    requireAdmin()
    const db = loadDB()
    return db.users.map((u) => safeUser(u))
  },

  async adminUpdateUser(id, updates) {
    await delay()
    requireAdmin()
    const db = loadDB()
    const idx = db.users.findIndex((u) => u._id === id)
    if (idx === -1) throw new ResponseError(404, 'User not found')
    db.users[idx] = { ...db.users[idx], ...updates }
    saveDB(db)
    return safeUser(db.users[idx])
  },

  async adminDeleteUser(id) {
    await delay()
    requireAdmin()
    const db = loadDB()
    db.users = db.users.filter((u) => u._id !== id)
    saveDB(db)
    return { success: true }
  },

  async adminListOrders() {
    await delay()
    requireAdmin()
    const db = loadDB()
    return [...db.orders].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  },

  async adminUpdateOrder(id, updates) {
    await delay()
    requireAdmin()
    const db = loadDB()
    const order = db.orders.find((o) => o._id === id)
    if (!order) throw new ResponseError(404, 'Order not found')
    Object.assign(order, updates)
    saveDB(db)
    return order
  },

  async adminCreateProduct(data) {
    await delay()
    requireAdmin()
    const db = loadDB()
    const product = {
      _id: uid('p'),
      slug: data.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
      rating: 0, numReviews: 0, sold: 0, isFeatured: false,
      images: data.images?.length ? data.images : [`https://placehold.co/600x600/f97316/white?text=${encodeURIComponent(data.name)}`],
      createdAt: new Date().toISOString(),
      ...data,
    }
    db.products.push(product)
    saveDB(db)
    return product
  },

  async adminUpdateProduct(id, updates) {
    await delay()
    requireAdmin()
    const db = loadDB()
    const idx = db.products.findIndex((p) => p._id === id)
    if (idx === -1) throw new ResponseError(404, 'Product not found')
    db.products[idx] = { ...db.products[idx], ...updates }
    saveDB(db)
    return db.products[idx]
  },

  async adminDeleteProduct(id) {
    await delay()
    requireAdmin()
    const db = loadDB()
    db.products = db.products.filter((p) => p._id !== id)
    saveDB(db)
    return { success: true }
  },

  async adminCreateCategory(data) {
    await delay()
    requireAdmin()
    const db = loadDB()
    const cat = { _id: uid('cat'), slug: data.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'), ...data }
    db.categories.push(cat)
    saveDB(db)
    return cat
  },

  async adminDeleteCategory(id) {
    await delay()
    requireAdmin()
    const db = loadDB()
    db.categories = db.categories.filter((c) => c._id !== id)
    saveDB(db)
    return { success: true }
  },
}

function currentUser() {
  const token = getToken()
  if (!token) return null
  const payload = decodeToken(token)
  if (!payload) return null
  const db = loadDB()
  return db.users.find((u) => u._id === payload.sub) || null
}
function safeUser(u) { const { password, ...rest } = u; return rest }
function requireAdmin() {
  const user = currentUser()
  if (!user || user.role !== 'admin') throw new ResponseError(403, 'Admin access required')
}
function last7Days(orders) {
  const days = []
  for (let i = 6; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i); d.setHours(0, 0, 0, 0)
    const next = new Date(d); next.setDate(next.getDate() + 1)
    const label = d.toLocaleDateString('en-US', { weekday: 'short' })
    const rev = orders.filter((o) => o.paymentStatus === 'paid' && new Date(o.createdAt) >= d && new Date(o.createdAt) < next).reduce((s, o) => s + o.total, 0)
    days.push({ day: label, revenue: +rev.toFixed(2) })
  }
  return days
}

export class ResponseError extends Error {
  constructor(status, message) { super(message); this.status = status }
}

// Reset the local DB (handy during dev)
export function resetMockDB() { localStorage.removeItem(DB_KEY); localStorage.removeItem(TOKEN_KEY) }
