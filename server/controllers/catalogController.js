const Product = require('../models/Product')
const Category = require('../models/Category')
const mongoose = require('mongoose')

const listProducts = async (req, res) => {
    if (mongoose.connection.readyState !== 1) return res.status(503).json({ message: 'Catalog temporarily unavailable' })
    try {
        const products = await Product.find({ active: { $ne: false } }).sort({ catalogId: 1 }).lean()
        res.json(products.map(({ _id, catalogId, ...product }) => ({ ...product, id: String(_id) })))
    } catch (error) {
        console.error('Catalog lookup failed:', error.message)
        res.status(500).json({ message: 'Unable to load products' })
    }
}

const listCategories = async (req, res) => {
    if (mongoose.connection.readyState !== 1) return res.status(503).json({ message: 'Categories temporarily unavailable' })
    try {
        res.json(await Category.find().sort({ _id: 1 }).lean())
    } catch (error) {
        console.error('Category lookup failed:', error.message)
        res.status(500).json({ message: 'Unable to load categories' })
    }
}

module.exports = { listProducts, listCategories }

