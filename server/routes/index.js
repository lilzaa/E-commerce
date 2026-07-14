import { Router } from 'express'
import { protect, admin } from '../middleware/auth.js'
import { upload, uploadToCloudinary } from '../middleware/upload.js'
import * as auth from '../controllers/authController.js'
import * as products from '../controllers/productController.js'
import * as categories from '../controllers/categoryController.js'
import * as cart from '../controllers/cartController.js'
import * as wishlist from '../controllers/wishlistController.js'
import * as orders from '../controllers/orderController.js'
import * as adminCtrl from '../controllers/adminController.js'

const router = Router()

// Auth
router.post('/auth/register', auth.register)
router.post('/auth/login', auth.login)
router.get('/auth/me', protect, auth.getMe)
router.put('/auth/profile', protect, auth.updateProfile)
router.post('/auth/forgot-password', auth.forgotPassword)
router.post('/auth/reset-password', auth.resetPassword)

// Image upload
router.post('/upload', protect, upload.single('image'), async (req, res) => {
  try {
    const url = await uploadToCloudinary(req.file)
    res.json({ success: true, url })
  } catch (e) { res.status(500).json({ success: false, message: 'Upload failed' }) }
})

// Products
router.get('/products', products.getProducts)
router.get('/products/:id', products.getProduct)
router.get('/products/:id/related', products.getRelatedProducts)
router.post('/products/:id/reviews', protect, products.addReview)

// Categories
router.get('/categories', categories.getCategories)
router.get('/categories/:id', categories.getCategory)

// Cart (protected)
router.get('/cart', protect, cart.getCart)
router.post('/cart', protect, cart.addToCart)
router.put('/cart', protect, cart.updateCartItem)
router.delete('/cart/:productId', protect, cart.removeFromCart)
router.delete('/cart', protect, cart.clearCart)

// Wishlist (protected)
router.get('/wishlist', protect, wishlist.getWishlist)
router.post('/wishlist', protect, wishlist.toggleWishlist)

// Orders (protected)
router.post('/orders', protect, orders.createOrder)
router.get('/orders', protect, orders.getMyOrders)
router.get('/orders/:id', protect, orders.getOrder)

// Admin
router.get('/admin/stats', protect, admin, adminCtrl.getStats)
router.get('/admin/users', protect, admin, adminCtrl.listUsers)
router.put('/admin/users/:id', protect, admin, adminCtrl.updateUser)
router.delete('/admin/users/:id', protect, admin, adminCtrl.deleteUser)
router.get('/admin/orders', protect, admin, adminCtrl.listOrders)
router.put('/admin/orders/:id', protect, admin, adminCtrl.updateOrder)
router.post('/admin/products', protect, admin, products.createProduct)
router.put('/admin/products/:id', protect, admin, products.updateProduct)
router.delete('/admin/products/:id', protect, admin, products.deleteProduct)
router.post('/admin/categories', protect, admin, categories.createCategory)
router.put('/admin/categories/:id', protect, admin, categories.updateCategory)
router.delete('/admin/categories/:id', protect, admin, categories.deleteCategory)

export default router
