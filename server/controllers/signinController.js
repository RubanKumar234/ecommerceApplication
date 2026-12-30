const bcrypt = require('bcrypt')
const crypto = require('crypto')
const User = require('../models/User')
const UserSession = require('../models/UserSession')

const cookieName = 'shophub_session'
const sessionDuration = 7 * 24 * 60 * 60 * 1000
const cookieOptions = {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
}

function hashToken(token) {
    return crypto.createHash('sha256').update(token).digest('hex')
}

function getToken(req) {
    const cookie = (req.headers.cookie || '').split(';').map((part) => part.trim())
        .find((part) => part.startsWith(cookieName + '='))
    const token = cookie ? cookie.slice(cookieName.length + 1) : ''
    return /^[a-f0-9]{64}$/.test(token) ? token : null
}

function publicUser(user) {
    return { id: user._id, name: user.name, email: user.email, isAdmin: user.isAdmin === true }
}

async function signIn(req, res) {
    const { email, password } = req.body || {}
    if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
        return res.status(400).json({ message: 'Email and password are required' })
    }

    try {
        const user = await User.findOne({ email: email.trim() })
        const valid = user && typeof user.password === 'string' && await bcrypt.compare(password, user.password)
        if (!valid || user.status !== 'Active' || (user.demoExpiresAt && user.demoExpiresAt <= new Date())) {
            return res.status(401).json({ message: 'Invalid email or password' })
        }

        const token = crypto.randomBytes(32).toString('hex')
        const expiresAt = new Date(Date.now() + sessionDuration)
        await UserSession.create({ tokenHash: hashToken(token), user: user._id, expiresAt })
        res.cookie(cookieName, token, { ...cookieOptions, maxAge: sessionDuration })
        return res.json({ user: publicUser(user) })
    } catch (error) {
        console.error('Sign in failed:', error.message)
        return res.status(500).json({ message: 'Unable to sign in' })
    }
}

async function currentUser(req, res) {
    const token = getToken(req)
    if (!token) return res.status(401).json({ message: 'Not signed in' })

    try {
        const session = await UserSession.findOne({ tokenHash: hashToken(token), expiresAt: { $gt: new Date() } }).populate('user')
        if (!session || !session.user || session.user.status !== 'Active' || (session.user.demoExpiresAt && session.user.demoExpiresAt <= new Date())) {
            return res.status(401).json({ message: 'Not signed in' })
        }
        return res.json({ user: publicUser(session.user) })
    } catch (error) {
        console.error('Session lookup failed:', error.message)
        return res.status(500).json({ message: 'Unable to check session' })
    }
}

async function signOut(req, res) {
    try {
        const token = getToken(req)
        if (token) await UserSession.deleteOne({ tokenHash: hashToken(token) })
        res.clearCookie(cookieName, cookieOptions)
        return res.status(204).end()
    } catch (error) {
        console.error('Sign out failed:', error.message)
        return res.status(500).json({ message: 'Unable to sign out' })
    }
}

module.exports = { signIn, currentUser, signOut }
