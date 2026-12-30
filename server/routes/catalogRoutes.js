const express = require('express')
const controller = require('../controllers/catalogController')

const router = express.Router()

router.get('/products', controller.listProducts)
router.get('/categories', controller.listCategories)

module.exports = router
