import Category from '../models/Category.js'

export const getCategories = async (req, res) => {
  const categories = await Category.find().sort('name')
  res.json({ success: true, data: categories })
}

export const getCategory = async (req, res) => {
  const category = await Category.findOne({ $or: [{ _id: req.params.id }, { slug: req.params.id }] })
  if (!category) return res.status(404).json({ success: false, message: 'Category not found' })
  res.json({ success: true, data: category })
}

export const createCategory = async (req, res) => {
  const category = await Category.create(req.body)
  res.status(201).json({ success: true, data: category })
}

export const updateCategory = async (req, res) => {
  const category = await Category.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
  if (!category) return res.status(404).json({ success: false, message: 'Category not found' })
  res.json({ success: true, data: category })
}

export const deleteCategory = async (req, res) => {
  const category = await Category.findByIdAndDelete(req.params.id)
  if (!category) return res.status(404).json({ success: false, message: 'Category not found' })
  res.json({ success: true, message: 'Category deleted' })
}
