const express = require('express')
const { optionalUser, requireUser } = require('../middlewares/session')
const controller = require('../controllers/reviewController')

const router = express.Router()

router.get('/:productId', controller.listReviews)
router.put('/:productId', optionalUser, requireUser, controller.saveReview)

module.exports = router
