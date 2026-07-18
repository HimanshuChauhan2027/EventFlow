require('dotenv').config()
const express = require('express')
const cors = require('cors')
const connectDB = require('./config/db')
const { notFound, errorHandler } = require('./middleware/errorMiddleware')

const authRoutes = require('./routes/authRoutes')
const eventRoutes = require('./routes/eventRoutes')
const adminRoutes = require('./routes/adminRoutes')

// Connect to MongoDB Atlas
connectDB()

const app = express()

// Allow the frontend (Next.js app) to call this API
const allowedOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:3000').split(',').map((o) => o.trim())
app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  }),
)

// Parse JSON bodies (increased limit to allow base64 event banner images)
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'EventFlow API is running' })
})

// Routes
app.use('/api/auth', authRoutes)
app.use('/api/events', eventRoutes)
app.use('/api/admin', adminRoutes)

// 404 + error handling (must be last)
app.use(notFound)
app.use(errorHandler)

const PORT = process.env.PORT || 5000
app.listen(PORT, () => {
  console.log(`EventFlow API server running on port ${PORT}`)
})
