require('dotenv').config({ path: require('path').join(__dirname, '.env'), quiet: true })
const mongoose = require('mongoose')
const config = require('./utils/config')

// Fail requests promptly while MongoDB is unavailable instead of buffering them.
mongoose.set('bufferCommands', false)
const app = require('./app')

async function connectDatabase() {
    try {
        await mongoose.connect(config.MONGODB_URI, { serverSelectionTimeoutMS: 10000 })
        console.log('Connected to database')
    } catch (error) {
        console.error('Unable to connect to the database; retrying in 5 seconds.')
        setTimeout(connectDatabase, 5000)
    }
}

mongoose.connection.on('disconnected', () => console.warn('Database disconnected; waiting for reconnection.'))
app.listen(config.PORT, config.HOST, () => console.log(`Server running at http://${config.HOST}:${config.PORT}`))
connectDatabase()


