const express = require('express')
const mongoose = require('mongoose')
const Product = require('../models/Product')
const Review = require('../models/Review')
const { optionalUser, requireUser } = require('../middlewares/session')
const router = express.Router()
router.get('/:productId', async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.productId)) return res.status(400).json({ message: 'Invalid product' })
    try {
        const reviews = await Review.find({ product: req.params.productId }).sort({ updatedAt: -1 }).populate('user', 'name').lean()
        res.json(reviews.map((review) => ({ id: review._id, rating: review.rating, comment: review.comment, name: review.user ? review.user.name : 'Customer', updatedAt: review.updatedAt })))
    } catch (error) { res.status(500).json({ message: 'Unable to load reviews' }) }
})
router.put('/:productId', optionalUser, requireUser, async (req, res) => {
    const { rating, comment } = req.body || {}
    if (!mongoose.isValidObjectId(req.params.productId) || !Number.isInteger(rating) || rating < 1 || rating > 5 || typeof comment !== 'string' || !comment.trim() || comment.trim().length > 500) return res.status(400).json({ message: 'Enter a rating and review (up to 500 characters)' })
    try {
        if (!await Product.exists({ _id: req.params.productId, active: { $ne: false } })) return res.status(404).json({ message: 'Product not found' })
        await Review.findOneAndUpdate({ product: req.params.productId, user: req.user._id }, { rating, comment: comment.trim() }, { upsert: true, runValidators: true })
        res.json({ message: 'Review saved' })
    } catch (error) { res.status(500).json({ message: 'Unable to save review' }) }
})
module.exports = router
