const mongoose = require('mongoose')

const productSchema = new mongoose.Schema({
    active: { type: Boolean, default: true },
    catalogId: { type: Number, required: true, unique: true },
    name: { type: String, required: true },
    category: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    image: { type: String, required: true },
    tag: String, brand: String, color: String, type: String, connectivity: String,
    material: String, model: String, gender: String, size: [String], ram: String, storage: String,
}, { versionKey: false })
module.exports = mongoose.model('Product', productSchema, 'products')
