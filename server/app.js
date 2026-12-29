const express = require('express')
const signupRouter = require('./routes/signupRoutes')
const signinRouter = require('./routes/signinRoutes')
const bodyParser = require('body-parser')
const logger = require('./middlewares/loggers')


const app = express()

/* app.use('/',(req, res) => {
    response.json('request received')
}) */
app.use(bodyParser.json())
app.use(logger)
app.use('/signup', signupRouter)
app.use('/signin', signinRouter)

module.exports = app
