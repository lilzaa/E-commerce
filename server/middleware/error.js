// Centralized error handler — mounted last
export const notFound = (req, res, next) => {
  const err = new Error(`Not found: ${req.originalUrl}`)
  err.status = 404
  next(err)
}

export const errorHandler = (err, req, res, next) => {
  const status = err.status || 500
  const message = err.message || 'Internal server error'
  // Mongoose validation
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map((e) => e.message).join(', ')
    return res.status(400).json({ success: false, message: `Validation error: ${errors}` })
  }
  // Mongoose duplicate key
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0]
    return res.status(409).json({ success: false, message: `${field} already exists` })
  }
  // Mongoose cast
  if (err.name === 'CastError') {
    return res.status(400).json({ success: false, message: `Invalid ${err.path}: ${err.value}` })
  }
  if (status === 500) console.error(err.stack)
  res.status(status).json({ success: false, message })
}
