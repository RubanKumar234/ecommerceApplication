const test = require('node:test')
const assert = require('node:assert/strict')
const express = require('express')
const Order = require('../models/Order')
const UserSession = require('../models/UserSession')

test('delivery tracking is admin-only and advances paid orders in sequence', async () => {
    const originalSession = UserSession.findOne
    const originalUpdate = Order.findOneAndUpdate
    const admin = { _id: '507f1f77bcf86cd799439011', status: 'Active', isAdmin: true }
    const order = { _id: '507f1f77bcf86cd799439012', status: 'created', deliveryStatus: 'pending', deliveryHistory: [], items: [] }
    let sessionUser = admin
    UserSession.findOne = () => ({ populate: async () => ({ user: sessionUser }) })
    Order.findOneAndUpdate = (query, update) => ({ select: () => ({ lean: async () => {
        const expected = query.deliveryStatus && query.deliveryStatus.$in ? query.deliveryStatus.$in : [query.deliveryStatus]
        if (query._id !== order._id || query.status !== order.status || !expected.includes(order.deliveryStatus)) return null
        order.deliveryStatus = update.$set.deliveryStatus
        order.deliveryHistory.push(update.$push.deliveryHistory)
        return { ...order }
    } }) })
    const app = express()
    app.use(express.json())
    app.use('/admin', require('../routes/adminRoutes'))
    const server = app.listen(0, '127.0.0.1')
    await new Promise((resolve) => server.once('listening', resolve))
    const url = `http://127.0.0.1:${server.address().port}/admin/orders/${order._id}/delivery`
    const update = (status, cookie = true) => fetch(url, { method: 'PUT', headers: { 'Content-Type': 'application/json', ...(cookie ? { cookie: `shophub_session=${'a'.repeat(64)}` } : {}) }, body: JSON.stringify({ status }) })
    try {
        assert.equal((await update('processing', false)).status, 401)
        sessionUser = { ...admin, isAdmin: false }
        assert.equal((await update('processing')).status, 403)
        sessionUser = admin
        assert.equal((await update('processing')).status, 409)
        order.status = 'paid'
        assert.equal((await update('shipped')).status, 409)
        assert.equal((await update('processing')).status, 200)
        assert.equal((await update('shipped')).status, 200)
        assert.equal((await update('delivered')).status, 200)
        assert.deepEqual(order.deliveryHistory.map((event) => event.status), ['processing', 'shipped', 'delivered'])
        assert.equal((await update('processing')).status, 409)
        assert.equal((await update('invalid')).status, 400)
    } finally {
        UserSession.findOne = originalSession
        Order.findOneAndUpdate = originalUpdate
        await new Promise((resolve) => server.close(resolve))
    }
})

test('order history only requests the signed-in customer orders', async () => {
    const originalSession = UserSession.findOne
    const originalFind = Order.find
    const user = { _id: '507f1f77bcf86cd799439011', status: 'Active' }
    UserSession.findOne = () => ({ populate: async () => ({ user }) })
    Order.find = (query) => {
        assert.equal(query.user, user._id)
        return { sort: () => ({ select: () => ({ lean: async () => [{ deliveryStatus: 'processing' }] }) }) }
    }
    const app = express()
    app.use('/orders', require('../routes/orderRoutes'))
    const server = app.listen(0, '127.0.0.1')
    await new Promise((resolve) => server.once('listening', resolve))
    try {
        const url = `http://127.0.0.1:${server.address().port}/orders`
        assert.equal((await fetch(url)).status, 401)
        const response = await fetch(url, { headers: { cookie: `shophub_session=${'a'.repeat(64)}` } })
        assert.equal(response.status, 200)
        assert.equal((await response.json())[0].deliveryStatus, 'processing')
    } finally {
        UserSession.findOne = originalSession
        Order.find = originalFind
        await new Promise((resolve) => server.close(resolve))
    }
})
