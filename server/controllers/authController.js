import crypto from 'crypto'
import User from '../models/User.js'
import { signToken } from '../middleware/auth.js'
import { sendEmail } from '../utils/email.js'

export const register = async (req, res) => {
  const { name, email, password } = req.body
  if (!name || !email || !password) return res.status(400).json({ success: false, message: 'All fields are required' })
  const exists = await User.findOne({ email })
  if (exists) return res.status(409).json({ success: false, message: 'Email already registered' })
  const user = await User.create({ name, email, password, avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(email)}` })
  const token = signToken(user)
  res.status(201).json({ success: true, token, user: user.toSafeJSON() })
}

export const login = async (req, res) => {
  const { email, password } = req.body
  if (!email || !password) return res.status(400).json({ success: false, message: 'Email and password required' })
  const user = await User.findOne({ email }).select('+password')
  if (!user || !(await user.matchPassword(password))) {
    return res.status(401).json({ success: false, message: 'Invalid email or password' })
  }
  const token = signToken(user)
  res.json({ success: true, token, user: user.toSafeJSON() })
}

export const getMe = async (req, res) => {
  res.json({ success: true, user: req.user.toSafeJSON() })
}

export const updateProfile = async (req, res) => {
  const { name, email, phone, address, avatar } = req.body
  const user = await User.findById(req.user._id)
  if (name) user.name = name
  if (email) user.email = email
  if (phone !== undefined) user.phone = phone
  if (address !== undefined) user.address = address
  if (avatar !== undefined) user.avatar = avatar
  await user.save()
  res.json({ success: true, user: user.toSafeJSON() })
}

export const forgotPassword = async (req, res) => {
  const { email } = req.body
  const user = await User.findOne({ email })
  // Always respond success to avoid email enumeration
  if (user) {
    const token = crypto.randomBytes(32).toString('hex')
    user.resetPasswordToken = crypto.createHash('sha256').update(token).digest('hex')
    user.resetPasswordExpires = Date.now() + 15 * 60 * 1000
    await user.save()
    const resetUrl = `${process.env.CLIENT_URL}/reset-password?token=${token}`
    try {
      await sendEmail({
        to: user.email,
        subject: 'Password reset — Noor',
        text: `Reset your password: ${resetUrl}`,
        html: `<p>Click <a href="${resetUrl}">here</a> to reset your password. Link expires in 15 minutes.</p>`,
      })
    } catch (e) { console.warn('Email send failed (non-blocking):', e.message) }
  }
  res.json({ success: true, message: 'If that email exists, a reset link has been sent' })
}

export const resetPassword = async (req, res) => {
  const { token, password } = req.body
  if (!token || !password) return res.status(400).json({ success: false, message: 'Token and password required' })
  const hashed = crypto.createHash('sha256').update(token).digest('hex')
  const user = await User.findOne({ resetPasswordToken: hashed, resetPasswordExpires: { $gt: Date.now() } })
  if (!user) return res.status(400).json({ success: false, message: 'Invalid or expired token' })
  user.password = password
  user.resetPasswordToken = undefined
  user.resetPasswordExpires = undefined
  await user.save()
  res.json({ success: true, message: 'Password reset successfully' })
}
