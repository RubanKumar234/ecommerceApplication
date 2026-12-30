const express = require('express')
const User = require('../models/User')
const { optionalUser, requireUser } = require('../middlewares/session')

const router = express.Router()
const requiredFields = ['name', 'phone', 'line1', 'city', 'state', 'postalCode']
const fields = [...requiredFields, 'line2']

router.use(optionalUser, requireUser)

router.get('/', (req, res) => {
    const saved = req.user.deliveryAddress
    if (!saved || !saved.name) return res.json({ address: null })
    const address = Object.fromEntries(fields.map((field) => [field, saved[field] || '']))
    res.json({ address })
})

router.put('/', async (req, res) => {
    const input = req.body && req.body.address
    if (!input || requiredFields.some((field) => typeof input[field] !== 'string' || !input[field].trim() || input[field].length > 150) ||
        (input.line2 != null && (typeof input.line2 !== 'string' || input.line2.length > 150))) {
        return res.status(400).json({ message: 'Complete the delivery details before saving' })
    }
    const address = Object.fromEntries(fields.map((field) => [field, (input[field] || '').trim()]))
    try {
        const result = await User.updateOne({ _id: req.user._id, status: 'Active' }, { $set: { deliveryAddress: address } })
        if (!result.matchedCount) return res.status(401).json({ message: 'Please sign in again' })
        res.json({ address })
    } catch (error) {
        console.error('Saving delivery address failed:', error.message)
        res.status(500).json({ message: 'Unable to save delivery details' })
    }
})

module.exports = router
