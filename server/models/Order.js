const mongoose = require('mongoose')

const orderSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    deliveryAddress: { name: String, phone: String, line1: String, line2: String, city: String, state: String, postalCode: String },
    items: [{ product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true }, name: String, quantity: Number, unitPrice: Number }],
    amount: { type: Number, required: true }, // paise
    currency: { type: String, default: 'INR' },
    razorpayOrderId: { type: String, required: true, unique: true },
    paymentId: String,
    status: { type: String, enum: ['created', 'authorized', 'paid'], default: 'created' },
    deliveryStatus: { type: String, enum: ['pending', 'processing', 'shipped', 'delivered'], default: 'pending' },
    deliveryHistory: [{ status: { type: String, enum: ['processing', 'shipped', 'delivered'], required: true }, updatedAt: { type: Date, required: true }, updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true } }],
}, { timestamps: true })
module.exports = mongoose.model('Order', orderSchema, 'orders')
