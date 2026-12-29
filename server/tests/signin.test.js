const test = require('node:test')
const assert = require('node:assert/strict')
const bcrypt = require('bcrypt')
const User = require('../models/User')
const UserSession = require('../models/UserSession')
const app = require('../app')

test('sign in, session lookup and sign out', async () => {
    const password = await bcrypt.hash('correct-password', 4)
    const user = { _id: '507f1f77bcf86cd799439011', name: 'Test User', email: 'test@example.com', password, status: 'Active' }
    const sessions = new Map()
    const original = { findUser: User.findOne, create: UserSession.create, findSession: UserSession.findOne, deleteSession: UserSession.deleteOne }
    User.findOne = async ({ email }) => email === user.email ? user : null
    UserSession.create = async (session) => { sessions.set(session.tokenHash, session) }
    UserSession.findOne = ({ tokenHash }) => ({
        populate: async () => sessions.has(tokenHash) ? { ...sessions.get(tokenHash), user } : null,
    })
    UserSession.deleteOne = async ({ tokenHash }) => { sessions.delete(tokenHash) }
    const server = app.listen(0, '127.0.0.1')
    await new Promise((resolve) => server.once('listening', resolve))
    const base = `http://127.0.0.1:${server.address().port}/signin`

    try {
        const post = (body) => fetch(base, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
        assert.equal((await post({ email: user.email, password: 'wrong' })).status, 401)
        assert.equal((await post({ email: 'missing@example.com', password: 'wrong' })).status, 401)
        const login = await post({ email: user.email, password: 'correct-password' })
        assert.equal(login.status, 200)
        const cookie = login.headers.get('set-cookie')
        assert.match(cookie, /HttpOnly/i)
        assert.equal((await login.json()).user.email, user.email)
        assert.equal((await fetch(base + '/session', { headers: { cookie } })).status, 200)
        assert.equal((await fetch(base + '/logout', { method: 'POST', headers: { cookie } })).status, 204)
        assert.equal((await fetch(base + '/session', { headers: { cookie } })).status, 401)
    } finally {
        await new Promise((resolve) => server.close(resolve))
        User.findOne = original.findUser
        UserSession.create = original.create
        UserSession.findOne = original.findSession
        UserSession.deleteOne = original.deleteSession
    }
})
