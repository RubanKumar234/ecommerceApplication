const Order = require('../models/Order')

const listOrders = async (req, res) => {
    try {
        const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 }).select('items amount currency status createdAt deliveryAddress deliveryStatus deliveryHistory.status deliveryHistory.updatedAt').lean()
        res.json(orders)
    } catch (error) {
        console.error('Order history failed:', error.message)
        res.status(500).json({ message: 'Unable to load orders' })
    }
}

module.exports = { listOrders }

