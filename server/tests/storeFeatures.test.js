const test = require('node:test')
const assert = require('node:assert/strict')
const crypto = require('crypto')
const express = require('express')
const Order = require('../models/Order')
const UserSession = require('../models/UserSession')

test('admin routes require an administrator', async () => {
    const original = UserSession.findOne
    let isAdmin = false
    UserSession.findOne = () => ({ populate: async () => ({ user: { status: 'Active', isAdmin } }) })
    const app = express()
    app.use(express.json())
    app.use('/admin', require('../routes/adminRoutes'))
    const server = app.listen(0, '127.0.0.1')
    await new Promise((resolve) => server.once('listening', resolve))
    const url = `http://127.0.0.1:${server.address().port}/admin/products`
    try {
        assert.equal((await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' })).status, 401)
        const options = { method: 'POST', headers: { 'Content-Type': 'application/json', cookie: `shophub_session=${'a'.repeat(64)}` }, body: '{}' }
        assert.equal((await fetch(url, options)).status, 403)
        isAdmin = true
        assert.equal((await fetch(url, options)).status, 400)
    } finally { UserSession.findOne = original; await new Promise((resolve) => server.close(resolve)) }
})

test('webhook verifies signatures and never downgrades paid orders', async () => {
    const find = Order.findOne, update = Order.updateOne, previousSecret = process.env.RAZORPAY_WEBHOOK_SECRET
    process.env.RAZORPAY_WEBHOOK_SECRET = 'webhook-test-secret'
    let status = 'created'
    Order.findOne = async () => ({ _id: '507f1f77bcf86cd799439012' })
    Order.updateOne = async (filter, change) => { if (!filter.status || status !== 'paid') status = change.$set.status }
    const app = express()
    app.use('/payments/webhook', express.raw({ type: 'application/json' }), require('../routes/paymentWebhook'))
    const server = app.listen(0, '127.0.0.1')
    await new Promise((resolve) => server.once('listening', resolve))
    const url = `http://127.0.0.1:${server.address().port}/payments/webhook`
    const send = (event, invalid = false) => {
        const body = JSON.stringify({ event, payload: { payment: { entity: { id: 'pay_abc', order_id: 'order_abc', amount: 1000, currency: 'INR' } } } })
        const signature = invalid ? '0'.repeat(64) : crypto.createHmac('sha256', process.env.RAZORPAY_WEBHOOK_SECRET).update(body).digest('hex')
        return fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-razorpay-signature': signature }, body })
    }
    try {
        assert.equal((await send('payment.captured', true)).status, 400)
        assert.equal(status, 'created')
        assert.equal((await send('payment.captured')).status, 200)
        assert.equal(status, 'paid')
        assert.equal((await send('payment.authorized')).status, 200)
        assert.equal(status, 'paid')
    } finally {
        Order.findOne = find; Order.updateOne = update
        if (previousSecret === undefined) delete process.env.RAZORPAY_WEBHOOK_SECRET
        else process.env.RAZORPAY_WEBHOOK_SECRET = previousSecret
        await new Promise((resolve) => server.close(resolve))
    }
})
