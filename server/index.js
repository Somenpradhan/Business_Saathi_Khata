import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import mongoose from 'mongoose'
import apiRouter from './routes/api.js'

const app = express()
const PORT = process.env.PORT || 5000
const MONGODB_URI = process.env.MONGODB_URI || ''
const CORS_ORIGIN = process.env.CORS_ORIGIN || '*'

app.use(cors({ origin: CORS_ORIGIN }))
app.use(express.json())

app.use('/api', apiRouter)

app.get('/', (_req, res) => {
  res.json({ service: 'Briskode Business Saathi API', status: 'running' })
})

async function startServer() {
  if (MONGODB_URI) {
    try {
      await mongoose.connect(MONGODB_URI)
      console.log('Connected to MongoDB')
    } catch (err) {
      console.error('MongoDB connection failed:', err.message)
    }
  } else {
    console.warn('MONGODB_URI is not set in .env — running without database connection')
  }

  app.listen(PORT, () => {
    console.log(`Business Saathi API listening on port ${PORT}`)
  })
}

startServer()

