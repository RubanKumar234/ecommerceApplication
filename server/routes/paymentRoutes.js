const express = require('express')
const mongoose = require('mongoose')
const crypto = require('crypto')
const { validatePaymentVerification } = require('razorpay/dist/utils/razorpay-utils')
const Product = require('../models/Product')
const Order = require('../models/Order')
const gateway = require('../services/paymentGateway')
const { optionalUser } = require('../middlewares/session')
const router = express.Router()

router.post('/orders', optionalUser, async (req, res) => {
    try {
        const { items, deliveryAddress } = req.body || {}
        const addressKeys = ['name', 'phone', 'line1', 'city', 'state', 'postalCode']
        if (!deliveryAddress || addressKeys.some((key) => typeof deliveryAddress[key] !== 'string' || !deliveryAddress[key].trim() || deliveryAddress[key].length > 150) || (deliveryAddress.line2 != null && (typeof deliveryAddress.line2 !== 'string' || deliveryAddress.line2.length > 150))) {
            return res.status(400).json({ message: 'Complete the delivery address' })
        }
        if (!Array.isArray(items) || !items.length || items.length > 50 || items.some((item) =>
            !item || typeof item.productId !== 'string' || !mongoose.isValidObjectId(item.productId) ||
            !Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 99) ||
            new Set(items.map((item) => item.productId)).size !== items.length) {
                return res.status(400).json({ message: 'Invalid cart items' })
        }
        const { client, keyId } = gateway.paymentGateway()
        const products = await Product.find({ _id: { $in: items.map((item) => item.productId) }, active: { $ne: false } }).lean()

        if (products.length !== items.length) 
            return res.status(400).json({ message: 'One or more products are unavailable' })

        const byId = new Map(products.map((product) => [String(product._id), product]))
        const lines = items.map(({ productId, quantity }) => {
            const product = byId.get(productId)
            return { product: product._id, name: product.name, quantity, unitPrice: Math.round(product.price * 100) }
        })

        const amount = lines.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0)

        if (!Number.isSafeInteger(amount) || amount < 100) 
            return res.status(400).json({ message: 'Invalid order total' })

        const receipt = `shop_${crypto.randomBytes(12).toString('hex')}`
        const remoteOrder = await client.orders.create({ amount, currency: 'INR', receipt })
        const address = Object.fromEntries([...addressKeys, 'line2'].map((key) => [key, (deliveryAddress[key] || '').trim()]))
        const order = await Order.create({ items: lines, amount, currency: 'INR', razorpayOrderId: remoteOrder.id, user: req.user && req.user._id, deliveryAddress: address })

        return res.status(201).json({ id: String(order._id), razorpayOrderId: remoteOrder.id, amount, currency: 'INR', keyId })

    } catch (error) {
        console.error('Creating payment order failed:', error.message)
        return res.status(error.status === 503 ? 503 : 500).json({ message: error.status === 503 ? error.message : 'Unable to start checkout' })
    }
})

router.post('/verify', async (req, res) => {
    try {
        const { orderId, razorpay_order_id: remoteId, razorpay_payment_id: paymentId, razorpay_signature: signature } = req.body || {}
        
        if (typeof orderId !== 'string' || !mongoose.isValidObjectId(orderId) || typeof remoteId !== 'string' || typeof paymentId !== 'string' || typeof signature !== 'string' || !/^order_[A-Za-z0-9]+$/.test(remoteId) || !/^pay_[A-Za-z0-9]+$/.test(paymentId) || !/^[a-f0-9]{64}$/i.test(signature)) {
            return res.status(400).json({ message: 'Invalid payment details' })
        }
        const { client, keySecret } = gateway.paymentGateway()
        const order = await Order.findById(orderId)
        
        if (!order || order.razorpayOrderId !== remoteId) 
            return res.status(404).json({ message: 'Order not found' })

        if (!validatePaymentVerification({ order_id: order.razorpayOrderId, payment_id: paymentId }, signature, keySecret)) {
            return res.status(400).json({ message: 'Payment verification failed' })
        }
        const payment = await client.payments.fetch(paymentId)

        if (payment.order_id !== order.razorpayOrderId || payment.amount !== order.amount || payment.currency !== order.currency) {
            return res.status(400).json({ message: 'Payment does not match order' })
        }

        if (!['authorized', 'captured'].includes(payment.status)) return res.status(409).json({ message: 'Payment has not been completed' })
        if (payment.status === 'captured') {
            await Order.updateOne({ _id: order._id }, { $set: { paymentId, status: 'paid' } })
        } else {
            await Order.updateOne({ _id: order._id, status: { $ne: 'paid' } }, { $set: { paymentId, status: 'authorized' } })
        }
        const updated = await Order.findById(order._id)
        return res.json({ status: updated.status, orderId: String(order._id) })
        
    } catch (error) {
        console.error('Payment verification failed:', error.message)
        return res.status(error.status === 503 ? 503 : 500).json({ message: error.status === 503 ? error.message : 'Unable to confirm payment. Please contact the store before retrying.' })
    }
})
module.exports = router
