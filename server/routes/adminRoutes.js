const express = require('express')
const mongoose = require('mongoose')
const Product = require('../models/Product')
const Category = require('../models/Category')
const Order = require('../models/Order')
const { optionalUser, requireUser, requireAdmin } = require('../middlewares/session')
const router = express.Router()
router.use(optionalUser, requireUser, requireAdmin)

router.get('/orders', async (req, res) => {
    try {
        const orders = await Order.find({ status: 'paid' }).sort({ createdAt: -1 }).select('items amount currency status createdAt deliveryStatus deliveryHistory.status deliveryHistory.updatedAt').lean()
        res.json(orders)
    } catch (error) {
        console.error('Admin order lookup failed:', error.message)
        res.status(500).json({ message: 'Unable to load orders' })
    }
})

router.put('/orders/:id/delivery', async (req, res) => {
    const previousStatus = { processing: 'pending', shipped: 'processing', delivered: 'shipped' }
    const status = req.body && req.body.status
    if (!mongoose.isValidObjectId(req.params.id) || !Object.hasOwn(previousStatus, status)) return res.status(400).json({ message: 'Invalid delivery status' })
    try {
        const expected = previousStatus[status]
        const query = { _id: req.params.id, status: 'paid', deliveryStatus: expected === 'pending' ? { $in: ['pending', null] } : expected }
        const event = { status, updatedAt: new Date(), updatedBy: req.user._id }
        const order = await Order.findOneAndUpdate(query, { $set: { deliveryStatus: status }, $push: { deliveryHistory: event } }, { new: true, runValidators: true }).select('items amount currency status createdAt deliveryStatus deliveryHistory.status deliveryHistory.updatedAt').lean()
        if (!order) return res.status(409).json({ message: 'Order must be paid and at the previous delivery stage. Refresh and try again.' })
        res.json(order)
    } catch (error) {
        console.error('Updating delivery status failed:', error.message)
        res.status(500).json({ message: 'Unable to update delivery status' })
    }
})

function productFields(body) {
    const { name, category, price, image, brand, color, tag } = body || {}
    if ([name, category, image, brand, color].some((value) => typeof value !== 'string' || !value.trim() || value.length > 500) || typeof price !== 'number' || !Number.isFinite(price) || price < 1 || price > 10000000 || (tag != null && (typeof tag !== 'string' || tag.length > 50))) return null
    try { const url = new URL(image); if (!['http:', 'https:'].includes(url.protocol)) return null } catch { return null }
    return { name: name.trim(), category: category.trim(), price, image: image.trim(), brand: brand.trim(), color: color.trim(), tag: (tag || '').trim() }
}
router.post('/products', async (req, res) => {
    const fields = productFields(req.body)
    if (!fields) return res.status(400).json({ message: 'Enter valid product details' })
    try {
        if (!await Category.exists({ name: fields.category })) return res.status(400).json({ message: 'Select an existing category' })
        const Counter = require('../models/Counter')
        const counter = await Counter.findOneAndUpdate({ _id: 'productCatalog' }, { $inc: { sequence: 1 } }, { upsert: true, new: true })
        const product = await Product.create({ ...fields, catalogId: 1000000000 + counter.sequence })
        res.status(201).json({ id: product._id })
    } catch (error) { res.status(500).json({ message: 'Unable to create product' }) }
})
router.put('/products/:id', async (req, res) => {
    const fields = productFields(req.body)
    if (!mongoose.isValidObjectId(req.params.id) || !fields) return res.status(400).json({ message: 'Enter valid product details' })
    try {
        if (!await Category.exists({ name: fields.category })) return res.status(400).json({ message: 'Select an existing category' })
        const product = await Product.findByIdAndUpdate(req.params.id, fields, { new: true, runValidators: true })
        if (!product) return res.status(404).json({ message: 'Product not found' })
        res.json({ id: product._id })
    } catch (error) { res.status(500).json({ message: 'Unable to update product' }) }
})
router.delete('/products/:id', async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid product' })
    try {
        const product = await Product.findByIdAndUpdate(req.params.id, { active: false }, { new: true })
        if (!product) return res.status(404).json({ message: 'Product not found' })
        res.status(204).end()
    } catch (error) { res.status(500).json({ message: 'Unable to remove product' }) }
})
module.exports = router
