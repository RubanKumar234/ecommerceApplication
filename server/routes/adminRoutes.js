const express = require('express')
const { optionalUser, requireUser, requireAdmin } = require('../middlewares/session')
const controller = require('../controllers/adminController')

const router = express.Router()

router.use(optionalUser, requireUser, requireAdmin)
router.get('/orders', controller.listOrders)
router.put('/orders/:id/delivery', controller.updateDelivery)
router.post('/products', controller.createProduct)
router.put('/products/:id', controller.updateProduct)
router.delete('/products/:id', controller.deleteProduct)

module.exports = router
