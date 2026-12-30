const express = require('express')
const controller = require('../controllers/paymentWebhookController')

const router = express.Router()

router.post('/', controller.handleWebhook)

module.exports = router
