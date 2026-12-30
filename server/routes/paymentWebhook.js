const express = require('express')
const { validateWebhookSignature } = require('razorpay/dist/utils/razorpay-utils')
const Order = require('../models/Order')
const router = express.Router()
router.post('/', async (req, res) => {
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET
    const signature = req.get('x-razorpay-signature') || ''
    if (!secret) return res.status(503).send('Webhook is not configured')
    if (!Buffer.isBuffer(req.body) || !/^[a-f0-9]{64}$/i.test(signature) || !validateWebhookSignature(req.body.toString('utf8'), signature, secret)) return res.status(400).send('Invalid signature')
    try {
        const event = JSON.parse(req.body.toString('utf8'))
        if (!['payment.authorized', 'payment.captured', 'order.paid'].includes(event.event)) return res.status(200).end()
        const payment = event.payload && event.payload.payment && event.payload.payment.entity
        if (!payment || !payment.order_id || !payment.id || !Number.isSafeInteger(payment.amount) || payment.currency !== 'INR') return res.status(400).send('Invalid payment')
        const paid = event.event !== 'payment.authorized'
        const order = await Order.findOne({ razorpayOrderId: payment.order_id, amount: payment.amount, currency: payment.currency })
        if (!order) return res.status(503).send('Order not yet available')
        if (paid) {
            await Order.updateOne({ _id: order._id }, { $set: { status: 'paid', paymentId: payment.id } })
        } else {
            await Order.updateOne({ _id: order._id, status: { $ne: 'paid' } }, { $set: { status: 'authorized', paymentId: payment.id } })
        }
        res.status(200).end()
    } catch (error) {
        console.error('Webhook processing failed:', error.message)
        res.status(error instanceof SyntaxError ? 400 : 500).send('Unable to process webhook')
    }
})
module.exports = router
