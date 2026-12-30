require('dotenv').config({ path: require('path').join(__dirname, '..', '.env'), quiet: true })
const crypto = require('crypto')
const bcrypt = require('bcrypt')
const mongoose = require('mongoose')
const User = require('../models/User')
const config = require('../utils/config')

async function createReviewer() {
    const email = `reviewer-${crypto.randomBytes(6).toString('hex')}@example.com`
    const password = crypto.randomBytes(18).toString('base64url')
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)

    await mongoose.connect(config.MONGODB_URI, { serverSelectionTimeoutMS: 10000 })
    await User.create({
        name: 'Course Reviewer',
        email,
        password: await bcrypt.hash(password, 12),
        status: 'Active',
        isAdmin: true,
        demoExpiresAt: expiresAt,
    })

    console.log('Temporary reviewer account created. Share these details privately:')
    console.log(`Email: ${email}`)
    console.log(`Password: ${password}`)
    console.log(`Expires (UTC): ${expiresAt.toISOString()}`)
    console.log('The password will not be shown again.')
}

createReviewer()
    .catch(() => {
        console.error('Unable to create reviewer account. Check the database connection and try again.')
        process.exitCode = 1
    })
    .finally(() => mongoose.disconnect())
