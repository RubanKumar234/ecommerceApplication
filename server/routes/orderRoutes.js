const express = require('express')
const { optionalUser, requireUser } = require('../middlewares/session')
const controller = require('../controllers/orderController')

const router = express.Router()

router.get('/', optionalUser, requireUser, controller.listOrders)

module.exports = router
