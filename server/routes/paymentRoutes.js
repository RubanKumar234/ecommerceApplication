const express = require('express')
const { optionalUser } = require('../middlewares/session')
const controller = require('../controllers/paymentController')

const router = express.Router()

router.post('/orders', optionalUser, controller.createOrder)
router.post('/verify', controller.verifyPayment)

module.exports = router
