const express = require('express')
const signupRouter = require('./routes/signupRoutes')
const signinRouter = require('./routes/signinRoutes')
const bodyParser = require('body-parser')
const logger = require('./middlewares/loggers')


const app = express()

app.use((req, res, next) => {
  res.set('Cache-Control', 'no-store')
  next()
})
app.use('/payments/webhook', express.raw({ type: 'application/json' }), require('./routes/paymentWebhook'))

/* app.use('/',(req, res) => {
    response.json('request received')
}) */
app.use(bodyParser.json())
app.use(logger)
app.use(require('./routes/catalogRoutes'))
app.use('/payments', require('./routes/paymentRoutes'))
app.use('/orders', require('./routes/orderRoutes'))
app.use('/delivery-address', require('./routes/deliveryAddressRoutes'))
app.use('/reviews', require('./routes/reviewRoutes'))
app.use('/admin', require('./routes/adminRoutes'))
app.use('/signup', signupRouter)
app.use('/signin', signinRouter)

module.exports = app
