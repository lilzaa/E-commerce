import multer from 'multer'
import { v2 as cloudinary } from 'cloudinary'
import { config } from '../config/index.js'

// Memory storage — files go to Cloudinary if configured, otherwise returned as data URLs
const storage = multer.memoryStorage()
export const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) cb(null, true)
    else cb(new Error('Only image files are allowed'), false)
  },
})

cloudinary.config({
  cloud_name: config.cloudinary.cloudName,
  api_key: config.cloudinary.apiKey,
  api_secret: config.cloudinary.apiSecret,
})

export const uploadToCloudinary = async (file) => {
  if (!config.cloudinary.cloudName) {
    // Fallback: return a base64 data URL (works for local dev without Cloudinary)
    return `data:${file.mimetype};base64,${file.buffer.toString('base64')}`
  }
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream({ folder: 'noor', resource_type: 'image' }, (err, result) => {
      if (err) reject(err)
      else resolve(result.secure_url)
    })
    stream.end(file.buffer)
  })
}
