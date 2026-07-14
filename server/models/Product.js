import mongoose from 'mongoose'

const reviewSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, required: true, maxlength: 500 },
}, { timestamps: true })

const productSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 200 },
  slug: { type: String, required: true, unique: true, lowercase: true },
  description: { type: String, required: true, maxlength: 2000 },
  price: { type: Number, required: true, min: 0 },
  comparePrice: { type: Number, min: 0, default: null },
  category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
  brand: { type: String, default: 'Generic' },
  images: [{ type: String }],
  stock: { type: Number, required: true, min: 0, default: 0 },
  sold: { type: Number, default: 0 },
  rating: { type: Number, default: 0 },
  numReviews: { type: Number, default: 0 },
  reviews: [reviewSchema],
  isFeatured: { type: Boolean, default: false },
}, { timestamps: true })

productSchema.pre('validate', function (next) {
  if (this.name && !this.slug) {
    this.slug = this.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
  }
  next()
})

productSchema.methods.recalculateRating = function () {
  if (this.reviews.length === 0) { this.rating = 0; this.numReviews = 0 }
  else {
    this.numReviews = this.reviews.length
    this.rating = +(this.reviews.reduce((s, r) => s + r.rating, 0) / this.reviews.length).toFixed(1)
  }
}

productSchema.index({ name: 'text', description: 'text', brand: 'text' })
productSchema.index({ price: 1, createdAt: -1, rating: -1, sold: -1 })

export default mongoose.model('Product', productSchema)
