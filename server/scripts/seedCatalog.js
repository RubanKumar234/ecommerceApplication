require('dotenv').config({ path: require('path').join(__dirname, '..', '.env'), quiet: true })
const mongoose = require('mongoose')
const { MONGODB_URI } = require('../utils/config')
const Product = require('../models/Product')
const Category = require('../models/Category')
const catalog = require('../data/catalog.json')

async function seed() {
    await mongoose.connect(MONGODB_URI)
    // Initialize collections and indexes before the upserts.
    await Promise.all([Category.init(), Product.init()])
    const names = [...new Set(catalog.map((product) => product.category))]
    for (const name of names) await Category.updateOne({ name }, { $setOnInsert: { name } }, { upsert: true })
    for (const { id, ...product } of catalog) {
        await Product.updateOne({ catalogId: id }, { $setOnInsert: { catalogId: id, ...product } }, { upsert: true })
    }
    console.log(`Seeded ${names.length} categories and ${catalog.length} products`)
}
seed().catch((error) => { console.error('Catalog seed failed:', error.message); process.exitCode = 1 }).finally(() => mongoose.disconnect())
