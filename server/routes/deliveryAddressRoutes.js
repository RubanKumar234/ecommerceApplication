const express = require('express')
const { optionalUser, requireUser } = require('../middlewares/session')
const controller = require('../controllers/deliveryAddressController')

const router = express.Router()

router.use(optionalUser, requireUser)
router.get('/', controller.getAddress)
router.put('/', controller.saveAddress)

module.exports = router
