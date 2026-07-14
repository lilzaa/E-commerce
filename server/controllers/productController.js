import Product from '../models/Product.js'

const SORT_MAP = {
  price_asc: { price: 1 },
  price_desc: { price: -1 },
  rating: { rating: -1 },
  newest: { createdAt: -1 },
  popular: { sold: -1 },
}

export const getProducts = async (req, res) => {
  const { search, category, minPrice, maxPrice, inStock, featured, sort = 'popular', page = 1, limit = 9 } = req.query
  const q = {}
  if (search) q.$text = { $search: search }
  if (category) q.category = category
  if (minPrice || maxPrice) {
    q.price = {}
    if (minPrice) q.price.$gte = +minPrice
    if (maxPrice) q.price.$lte = +maxPrice
  }
  if (inStock === 'true') q.stock = { $gt: 0 }
  if (featured === 'true') q.isFeatured = true

  const pageNum = Math.max(1, +page)
  const limitNum = Math.min(50, +limit)
  const skip = (pageNum - 1) * limitNum

  const [data, total] = await Promise.all([
    Product.find(q).sort(SORT_MAP[sort] || SORT_MAP.popular).skip(skip).limit(limitNum).populate('category', 'name slug'),
    Product.countDocuments(q),
  ])
  const pages = Math.ceil(total / limitNum) || 1
  res.json({ success: true, data, total, page: pageNum, pages })
}

export const getProduct = async (req, res) => {
  const product = await Product.findOne({ $or: [{ _id: req.params.id }, { slug: req.params.id }] }).populate('category', 'name slug')
  if (!product) return res.status(404).json({ success: false, message: 'Product not found' })
  res.json({ success: true, data: product })
}

export const getRelatedProducts = async (req, res) => {
  const product = await Product.findById(req.params.id)
  if (!product) return res.json({ success: true, data: [] })
  const related = await Product.find({ category: product.category, _id: { $ne: product._id } }).limit(4)
  res.json({ success: true, data: related })
}

export const createProduct = async (req, res) => {
  const product = await Product.create(req.body)
  res.status(201).json({ success: true, data: product })
}

export const updateProduct = async (req, res) => {
  const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
  if (!product) return res.status(404).json({ success: false, message: 'Product not found' })
  res.json({ success: true, data: product })
}

export const deleteProduct = async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id)
  if (!product) return res.status(404).json({ success: false, message: 'Product not found' })
  res.json({ success: true, message: 'Product deleted' })
}

export const addReview = async (req, res) => {
  const { rating, comment } = req.body
  if (!rating || !comment) return res.status(400).json({ success: false, message: 'Rating and comment required' })
  const product = await Product.findById(req.params.id)
  if (!product) return res.status(404).json({ success: false, message: 'Product not found' })
  const already = product.reviews.find((r) => r.user.toString() === req.user._id.toString())
  if (already) return res.status(400).json({ success: false, message: 'You already reviewed this product' })
  product.reviews.push({ user: req.user._id, name: req.user.name, rating: +rating, comment })
  product.recalculateRating()
  await product.save()
  res.status(201).json({ success: true, message: 'Review added', data: product })
}
