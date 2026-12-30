const crypto = require('crypto')
const UserSession = require('../models/UserSession')

async function optionalUser(req, res, next) {
    const cookie = (req.headers.cookie || '').split(';').map((part) => part.trim()).find((part) => part.startsWith('shophub_session='))
    const token = cookie ? cookie.slice('shophub_session='.length) : ''
    if (!/^[a-f0-9]{64}$/.test(token)) return next()
    try {
        const tokenHash = crypto.createHash('sha256').update(token).digest('hex')
        const session = await UserSession.findOne({ tokenHash, expiresAt: { $gt: new Date() } }).populate('user')
        if (session && session.user && session.user.status === 'Active' && (!session.user.demoExpiresAt || session.user.demoExpiresAt > new Date())) req.user = session.user
        next()
    } catch (error) {
        console.error('Session lookup failed:', error.message)
        res.status(500).json({ message: 'Unable to check session' })
    }
}
function requireUser(req, res, next) {
    if (!req.user) return res.status(401).json({ message: 'Please sign in' })
    next()
}
function requireAdmin(req, res, next) {
    if (!req.user || req.user.isAdmin !== true) return res.status(403).json({ message: 'Admin access required' })
    next()
}
module.exports = { optionalUser, requireUser, requireAdmin }
