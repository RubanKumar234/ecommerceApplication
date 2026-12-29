const express = require('express')
const { registerNewUser } = require('../controllers/signupController')


const signupRouter = express.Router()

signupRouter.post('/register', registerNewUser)

module.exports = signupRouter