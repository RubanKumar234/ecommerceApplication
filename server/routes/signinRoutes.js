const express = require('express')
const { signIn, currentUser, signOut } = require('../controllers/signinController')

const router = express.Router()
router.post('/', signIn)
router.get('/session', currentUser)
router.post('/logout', signOut)

module.exports = router
