import { connectDB, config } from './config/index.js'
import User from './models/User.js'
import Product from './models/Product.js'
import Category from './models/Category.js'
import Order from './models/Order.js'

const img = (id) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=900`

const seed = async () => {
  await connectDB()
  console.log('🌱 Seeding database...')

  await Promise.all([User.deleteMany({}), Product.deleteMany({}), Category.deleteMany({}), Order.deleteMany({})])

  // Admin + demo user
  const admin = await User.create({
    name: 'Store Admin', email: 'admin@noor.shop', password: 'admin123', role: 'admin',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=admin',
  })
  const demo = await User.create({
    name: 'Demo User', email: 'demo@noor.shop', password: 'demo123', role: 'user',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=demo',
  })
  console.log('  ✓ Users created')

  // Categories
  const cats = await Category.create([
    { name: 'Audio', slug: 'audio', description: 'Headphones, earbuds & speakers' },
    { name: 'Wearables', slug: 'wearables', description: 'Smartwatches & fitness trackers' },
    { name: 'Photography', slug: 'photography', description: 'Cameras, lenses & accessories' },
    { name: 'Computing', slug: 'computing', description: 'Laptops, keyboards & mice' },
    { name: 'Gaming', slug: 'gaming', description: 'Consoles, controllers & games' },
    { name: 'Mobile', slug: 'mobile', description: 'Phones & accessories' },
  ])
  console.log('  ✓ Categories created')

  // Products
  const products = await Product.create([
    { name: 'Aura Pro Wireless Headphones', description: 'Studio-grade wireless headphones with adaptive noise cancellation, 40-hour battery, and spatial audio.', price: 349, comparePrice: 429, category: cats[0]._id, brand: 'Aura', images: [img(3394650), img(3394651)], stock: 24, rating: 4.8, numReviews: 2, sold: 980, isFeatured: true },
    { name: 'Pulse Buds Mini', description: 'Tiny but mighty true wireless earbuds with active noise cancellation.', price: 129, category: cats[0]._id, brand: 'Pulse', images: [img(3780649)], stock: 88, rating: 4.5, numReviews: 0, sold: 1240 },
    { name: 'Tempo Smartwatch Series 7', description: 'Always-on retina display, blood oxygen sensor, ECG, and 5-day battery life.', price: 399, comparePrice: 449, category: cats[1]._id, brand: 'Tempo', images: [img(4370375), img(4370376)], stock: 15, rating: 4.7, numReviews: 1, sold: 670, isFeatured: true },
    { name: 'Tempo Band Fitness Tracker', description: 'Lightweight fitness tracker with 14-day battery and 30+ workout modes.', price: 79, comparePrice: 99, category: cats[1]._id, brand: 'Tempo', images: [img(4370378)], stock: 120, rating: 4.3, numReviews: 0, sold: 2100 },
    { name: 'Lumina Mirrorless Camera X2', description: '33MP full-frame mirrorless camera with 8K video and in-body stabilization.', price: 1899, category: cats[2]._id, brand: 'Lumina', images: [img(90946)], stock: 8, rating: 4.9, numReviews: 1, sold: 320, isFeatured: true },
    { name: 'Lumina 50mm Prime Lens', description: 'Fast f/1.4 prime lens for creamy bokeh and razor sharpness.', price: 599, comparePrice: 699, category: cats[2]._id, brand: 'Lumina', images: [img(6035281)], stock: 30, rating: 4.6, numReviews: 0, sold: 410 },
    { name: 'Nimbus 14 UltraBook', description: '14-inch OLED laptop with the new M3 chip, 18-hour battery, and 1.2kg featherweight design.', price: 1499, comparePrice: 1699, category: cats[3]._id, brand: 'Nimbus', images: [img(18105), img(1029757)], stock: 12, rating: 4.8, numReviews: 0, sold: 540, isFeatured: true },
    { name: 'Tactile Mechanical Keyboard', description: '75% hot-swappable mechanical keyboard with PBT keycaps and per-key RGB.', price: 159, category: cats[3]._id, brand: 'Tactile', images: [img(1772123)], stock: 60, rating: 4.7, numReviews: 0, sold: 880 },
    { name: 'Vortex Console X', description: 'Next-gen gaming console with 4K 120fps, 1TB SSD, and ray tracing.', price: 499, category: cats[4]._id, brand: 'Vortex', images: [img(1170410)], stock: 20, rating: 4.6, numReviews: 0, sold: 1500, isFeatured: true },
    { name: 'Vortex Wireless Controller', description: 'Ergonomic wireless controller with haptic feedback and 40-hour battery.', price: 69, comparePrice: 79, category: cats[4]._id, brand: 'Vortex', images: [img(1170412)], stock: 95, rating: 4.4, numReviews: 0, sold: 1900 },
    { name: 'Helio 5G Smartphone', description: '6.7-inch 120Hz AMOLED, triple 50MP camera system, and titanium frame.', price: 899, comparePrice: 999, category: cats[5]._id, brand: 'Helio', images: [img(47261)], stock: 40, rating: 4.5, numReviews: 0, sold: 1100, isFeatured: true },
    { name: 'Helio Fast Charger 65W', description: 'GaN-based 65W charger that powers your phone, laptop, and earbuds simultaneously.', price: 49, comparePrice: 59, category: cats[5]._id, brand: 'Helio', images: [img(4348404)], stock: 200, rating: 4.2, numReviews: 0, sold: 2300 },
  ])
  console.log('  ✓ Products created')

  // Sample orders
  await Order.create([
    { user: demo._id, items: [{ product: products[0]._id, name: products[0].name, price: 349, qty: 1, image: products[0].images[0] }], shipping: { name: 'Demo User', phone: '+919999999999', address: '12 MG Road', city: 'Bengaluru', state: 'KA', zip: '560001', country: 'India' }, paymentMethod: 'card', paymentStatus: 'paid', subtotal: 349, shippingCost: 0, tax: 17.45, total: 366.45, status: 'delivered' },
    { user: demo._id, items: [{ product: products[2]._id, name: products[2].name, price: 399, qty: 1, image: products[2].images[0] }], shipping: { name: 'Demo User', phone: '+919999999999', address: '12 MG Road', city: 'Bengaluru', state: 'KA', zip: '560001', country: 'India' }, paymentMethod: 'card', paymentStatus: 'paid', subtotal: 399, shippingCost: 0, tax: 19.95, total: 418.95, status: 'shipped' },
    { user: demo._id, items: [{ product: products[7]._id, name: products[7].name, price: 159, qty: 2, image: products[7].images[0] }], shipping: { name: 'Demo User', phone: '+919999999999', address: '12 MG Road', city: 'Bengaluru', state: 'KA', zip: '560001', country: 'India' }, paymentMethod: 'cod', paymentStatus: 'pending', subtotal: 318, shippingCost: 10, tax: 15.9, total: 343.90, status: 'processing' },
  ])
  console.log('  ✓ Orders created')

  console.log('\n✅ Seed complete!')
  console.log('   Admin:  admin@noor.shop / admin123')
  console.log('   User:   demo@noor.shop / demo123')
  process.exit(0)
}

seed().catch((e) => { console.error('Seed failed:', e); process.exit(1) })
