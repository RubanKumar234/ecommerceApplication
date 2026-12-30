const test = require('node:test')
const assert = require('node:assert/strict')
const express = require('express')
const User = require('../models/User')
const UserSession = require('../models/UserSession')

const address = { name: ' Customer ', phone: '1234567890', line1: ' Street ', line2: '', city: 'City', state: 'State', postalCode: '123456' }

test('delivery addresses require a session and belong to the signed-in user', async () => {
    const originalSession = UserSession.findOne
    const originalUpdate = User.updateOne
    const user = { _id: '507f1f77bcf86cd799439011', status: 'Active' }
    UserSession.findOne = () => ({ populate: async () => ({ user }) })
    User.updateOne = async (query, update) => {
        assert.equal(query._id, user._id)
        user.deliveryAddress = update.$set.deliveryAddress
        return { matchedCount: 1 }
    }
    const app = express()
    app.use(express.json())
    app.use('/delivery-address', require('../routes/deliveryAddressRoutes'))
    const server = app.listen(0, '127.0.0.1')
    await new Promise((resolve) => server.once('listening', resolve))
    const url = `http://127.0.0.1:${server.address().port}/delivery-address`
    const headers = { 'Content-Type': 'application/json', cookie: `shophub_session=${'a'.repeat(64)}` }
    try {
        assert.equal((await fetch(url)).status, 401)
        assert.equal((await fetch(url, { method: 'PUT', headers, body: JSON.stringify({ address: { ...address, city: '  ' } }) })).status, 400)
        const saved = await fetch(url, { method: 'PUT', headers, body: JSON.stringify({ address }) })
        assert.equal(saved.status, 200)
        assert.equal((await saved.json()).address.name, 'Customer')
        const loaded = await fetch(url, { headers })
        assert.equal((await loaded.json()).address.line1, 'Street')
    } finally {
        UserSession.findOne = originalSession
        User.updateOne = originalUpdate
        await new Promise((resolve) => server.close(resolve))
    }
})
