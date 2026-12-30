const test = require('node:test')
const assert = require('node:assert/strict')
const bcrypt = require('bcrypt')
const express = require('express')
const User = require('../models/User')
const UserSession = require('../models/UserSession')

const token = 'a'.repeat(64)

test('expired reviewer accounts cannot sign in or use an existing admin session', async () => {
    const findUser = User.findOne
    const findSession = UserSession.findOne
    const reviewer = {
        _id: '507f1f77bcf86cd799439011', name: 'Reviewer', email: 'reviewer@example.com',
        password: await bcrypt.hash('temporary-password', 4), status: 'Active', isAdmin: true,
        demoExpiresAt: new Date(Date.now() - 1000),
    }
    User.findOne = async () => reviewer
    UserSession.findOne = () => ({ populate: async () => ({ user: reviewer }) })
    const app = express()
    app.use(express.json())
    app.use('/signin', require('../routes/signinRoutes'))
    app.use('/admin', require('../routes/adminRoutes'))
    const server = app.listen(0, '127.0.0.1')
    await new Promise((resolve) => server.once('listening', resolve))
    const base = `http://127.0.0.1:${server.address().port}`
    try {
        const login = await fetch(base + '/signin', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: reviewer.email, password: 'temporary-password' }) })
        assert.equal(login.status, 401)
        const headers = { cookie: `shophub_session=${token}` }
        assert.equal((await fetch(base + '/signin/session', { headers })).status, 401)
        assert.equal((await fetch(base + '/admin/orders', { headers })).status, 401)
    } finally {
        User.findOne = findUser
        UserSession.findOne = findSession
        await new Promise((resolve) => server.close(resolve))
    }
})
