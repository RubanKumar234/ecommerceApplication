const Razorpay = require('razorpay')

function paymentGateway() {
    const keyId = process.env.RAZORPAY_KEY_ID
    const keySecret = process.env.RAZORPAY_KEY_SECRET
    if (!keyId || !keyId.startsWith('rzp_test_') || !keySecret) {
        const error = new Error('Razorpay test credentials are not configured')
        error.status = 503
        throw error
    }
    return { keyId, keySecret, client: new Razorpay({ key_id: keyId, key_secret: keySecret }) }
}
module.exports = { paymentGateway }
