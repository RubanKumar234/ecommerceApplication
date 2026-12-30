const test = require('node:test')
const assert = require('node:assert/strict')
const crypto = require('crypto')
const express = require('express')
const Product = require('../models/Product')
const Order = require('../models/Order')
const gateway = require('../services/paymentGateway')

test('checkout uses database prices and verifies captured payments', async () => {
    const productId = '507f1f77bcf86cd799439011', localId = '507f1f77bcf86cd799439012'
    const remoteId = 'order_ABC123', paymentId = 'pay_ABC123', secret = 'test-secret'
    const original = { find: Product.find, create: Order.create, findById: Order.findById, updateOne: Order.updateOne, gateway: gateway.paymentGateway }
    let savedOrder, remoteAmount, status = 'captured'
    Product.find = () => ({ lean: async () => [{ _id: productId, name: 'Item', price: 125 }] })
    Order.create = async (data) => { savedOrder = { ...data, _id: localId, save: async () => {} }; return savedOrder }
    Order.findById = async () => savedOrder
    Order.updateOne = async (filter, update) => {
        if (!filter.status || savedOrder.status !== 'paid') Object.assign(savedOrder, update.$set)
    }
    gateway.paymentGateway = () => ({ keyId: 'rzp_test_example', keySecret: secret, client: {
        orders: { create: async (data) => { remoteAmount = data.amount; return { id: remoteId } } },
        payments: { fetch: async () => ({ order_id: remoteId, amount: 25000, currency: 'INR', status }) },
    } })
    const app = express()
    app.use(express.json())
    app.use('/payments', require('../routes/paymentRoutes'))
    const server = app.listen(0, '127.0.0.1')
    await new Promise((resolve) => server.once('listening', resolve))
    const base = `http://127.0.0.1:${server.address().port}/payments`
    const post = (url, body) => fetch(base + url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
    const deliveryAddress = { name: 'Test', phone: '1234567890', line1: '1 Main Street', city: 'City', state: 'State', postalCode: '123456' }
    try {
        assert.equal((await post('/orders', { items: [{ productId, quantity: 1 }] })).status, 400)
        assert.equal((await post('/orders', { items: [{ productId, quantity: 0 }], deliveryAddress })).status, 400)
        const created = await post('/orders', { items: [{ productId, quantity: 2, price: 1 }], deliveryAddress })
        assert.equal(created.status, 201)
        assert.equal(remoteAmount, 25000)
        const signature = crypto.createHmac('sha256', secret).update(`${remoteId}|${paymentId}`).digest('hex')
        const payload = { orderId: localId, razorpay_order_id: remoteId, razorpay_payment_id: paymentId, razorpay_signature: signature }
        assert.equal((await post('/verify', { ...payload, razorpay_signature: '0'.repeat(64) })).status, 400)
        assert.equal(savedOrder.status, undefined)
        status = 'authorized'
        assert.equal((await (await post('/verify', payload)).json()).status, 'authorized')
        status = 'captured'
        assert.equal((await (await post('/verify', payload)).json()).status, 'paid')
    } finally {
        await new Promise((resolve) => server.close(resolve))
        Product.find = original.find
        Order.create = original.create
        Order.findById = original.findById
        Order.updateOne = original.updateOne
        gateway.paymentGateway = original.gateway
    }
})
