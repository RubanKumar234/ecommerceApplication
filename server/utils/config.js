const MONGODB_URI = process.env.MONGODB_URI
const PORT = Number(process.env.PORT || 3001)
const HOST = process.env.HOST || '127.0.0.1'

if (!MONGODB_URI) {
  throw new Error('MONGODB_URI is required')
}

module.exports = { MONGODB_URI, PORT, HOST }