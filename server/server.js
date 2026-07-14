import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import compression from 'compression'
import morgan from 'morgan'
import cookieParser from 'cookie-parser'
import rateLimit from 'express-rate-limit'
import mongoSanitize from 'express-mongo-sanitize'
import { config, connectDB } from './config/index.js'
import routes from './routes/index.js'
import { notFound, errorHandler } from './middleware/error.js'

const app = express()

// Security & utility middleware
app.use(helmet())
app.use(cors({ origin: config.clientUrl, credentials: true }))
app.use(compression())
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))
app.use(cookieParser())
app.use(mongoSanitize())
if (config.nodeEnv === 'development') app.use(morgan('dev'))

// Rate limiting
app.use('/api', rateLimit({ windowMs: 15 * 60 * 1000, max: 300 }))

// Health check
app.get('/health', (req, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }))

// API routes
app.use('/api', routes)

// 404 + error handler (must be last)
app.use(notFound)
app.use(errorHandler)

const start = async () => {
  await connectDB()
  app.listen(config.port, () => {
    console.log(`🚀 Noor API running on http://localhost:${config.port}`)
    console.log(`   Environment: ${config.nodeEnv}`)
    if (!config.mongoUri) console.log('   ⚠️  Running without MongoDB — set MONGO_URI in server/.env')
  })
}

start()

export default app
