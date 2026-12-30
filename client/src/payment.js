let checkoutScript
function loadCheckout() {
  if (window.Razorpay) return Promise.resolve()
  if (!checkoutScript) {
    checkoutScript = new Promise((resolve, reject) => {
      const script = document.createElement('script')
      script.src = 'https://checkout.razorpay.com/v1/checkout.js'
      script.onload = resolve
      script.onerror = () => { script.remove(); reject(new Error('Unable to load Razorpay Checkout. Please try again.')) }
      document.head.appendChild(script)
    }).catch((error) => { checkoutScript = null; throw error })
  }
  return checkoutScript
}

async function post(url, body) {
  const response = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
  const data = await response.json()
  if (!response.ok) throw new Error(data.message || 'Checkout failed')
  return data
}

export function startPayment(items, deliveryAddress, callback) {
  let finished = false
  const finish = (error, result) => {
    if (finished) return
    finished = true
    callback(error, result)
  }

  async function openCheckout() {
    await loadCheckout()
    const order = await post('/api/payments/orders', { items: items.map(({ product, quantity }) => ({ productId: product.id, quantity })), deliveryAddress })
    let verifying = false
    const checkout = new window.Razorpay({
      key: order.keyId, order_id: order.razorpayOrderId, amount: order.amount, currency: order.currency,
      name: 'ShopHub', description: 'Test payment — no real order',
      handler: async (payment) => {
        verifying = true
        try {
          const result = await post('/api/payments/verify', { ...payment, orderId: order.id })
          finish(null, result)
        } catch (error) {
          finish(new Error(`${error.message} Order reference: ${order.id}`))
        }
      },
      modal: { ondismiss: () => { if (!verifying) finish(new Error('Payment cancelled. Your cart is unchanged.')) } },
      theme: { color: '#b62e24' },
    })
    checkout.open()
  }

  openCheckout().catch((error) => finish(error))
}
