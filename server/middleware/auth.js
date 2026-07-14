import jwt from 'jsonwebtoken'
import User from '../models/User.js'
import { config } from '../config/index.js'

export const protect = async (req, res, next) => {
  let token
  if (req.headers.authorization?.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1]
  }
  if (!token) return res.status(401).json({ success: false, message: 'Not authorized — no token' })

  try {
    const decoded = jwt.verify(token, config.jwtSecret)
    const user = await User.findById(decoded.sub)
    if (!user) return res.status(401).json({ success: false, message: 'User no longer exists' })
    req.user = user
    next()
  } catch {
    res.status(401).json({ success: false, message: 'Not authorized — invalid token' })
  }
}

export const admin = (req, res, next) => {
  if (req.user?.role !== 'admin') return res.status(403).json({ success: false, message: 'Admin access required' })
  next()
}

export const signToken = (user) =>
  jwt.sign({ sub: user._id, role: user.role }, config.jwtSecret, { expiresIn: config.jwtExpiresIn })
