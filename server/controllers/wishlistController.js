import Wishlist from '../models/Wishlist.js'

export const getWishlist = async (req, res) => {
  let wishlist = await Wishlist.findOne({ user: req.user._id }).populate('products')
  if (!wishlist) wishlist = await Wishlist.create({ user: req.user._id, products: [] })
  res.json({ success: true, data: wishlist.products })
}

export const toggleWishlist = async (req, res) => {
  const { productId } = req.body
  let wishlist = await Wishlist.findOne({ user: req.user._id })
  if (!wishlist) wishlist = await Wishlist.create({ user: req.user._id, products: [] })
  const idx = wishlist.products.findIndex((p) => p.toString() === productId)
  if (idx === -1) wishlist.products.push(productId)
  else wishlist.products.splice(idx, 1)
  await wishlist.save()
  res.json({ success: true, data: wishlist.products })
}
