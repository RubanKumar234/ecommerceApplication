import { ArrowLeft, Minus, Plus, ShoppingBag } from 'lucide-react'
import { useEffect, useState } from 'react'
import { notify } from '../notifications'

const money = (amount) => `₹${amount.toLocaleString('en-IN')}`

export default function CartPage({ items, onChangeQuantity, onCheckout, navigate, sessionReady, checkoutBusy, user }) {
  const [address, setAddress] = useState({ name: '', phone: '', line1: '', line2: '', city: '', state: '', postalCode: '' })
  const [addressLoading, setAddressLoading] = useState(Boolean(user))
  const [addressSaving, setAddressSaving] = useState(false)
  useEffect(() => {
    if (!user) return
    const controller = new AbortController()
    fetch('/api/delivery-address', { signal: controller.signal })
      .then((response) => { if (!response.ok) throw new Error('Unable to load your saved address'); return response.json() })
      .then((data) => { if (data.address) setAddress(data.address) })
      .catch((error) => { if (error.name !== 'AbortError') notify.error(error.message) })
      .finally(() => { if (!controller.signal.aborted) setAddressLoading(false) })
    return () => controller.abort()
  }, [user])

  const saveAddress = async () => {
    const requiredFields = ['name', 'phone', 'line1', 'city', 'state', 'postalCode']
    if (requiredFields.some((field) => !address[field].trim())) {
      notify.error('Complete the delivery details before saving.')
      return
    }
    setAddressSaving(true)
    try {
      const response = await fetch('/api/delivery-address', {
        method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ address }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Unable to save delivery details')
      setAddress(data.address)
      notify.success('Delivery details saved to your account.')
    } catch (error) {
      notify.error(error.message)
    } finally {
      setAddressSaving(false)
    }
  }
  const count = items.reduce((sum, item) => sum + item.quantity, 0)
  const total = items.reduce((sum, item) => sum + item.quantity * item.product.price, 0)
  return (
    <main className="cart-page">
      <a className="cart-back" href="/" onClick={(event) => navigate(event, '/')}><ArrowLeft size={17} /> Continue shopping</a>
      <div className="cart-page-heading"><p>YOUR SHOPHUB BAG</p><h1>Your cart<span>.</span></h1><p>{count} {count === 1 ? 'item' : 'items'} in your cart</p></div>
      <div className="cart-page-layout">
        <section className="cart-page-items" aria-label="Cart items">
          {items.length === 0 ? <div className="cart-empty"><ShoppingBag size={32} /><h2>Your cart is empty</h2><p>Find something you love and add it to your bag.</p><a href="/" onClick={(event) => navigate(event, '/')}>Explore products</a></div> : items.map(({ product, quantity }) => (
            <article className="cart-page-item" key={product.id}>
              <img src={product.image} alt={product.name} />
              <div className="cart-page-item-info"><p>{product.category}</p><h2>{product.name}</h2><span>{money(product.price)} each</span>
                <div className="quantity-controls"><button type="button" disabled={checkoutBusy} onClick={() => onChangeQuantity(product.id, -1)} aria-label={`Remove one ${product.name}`}><Minus size={15} /></button><span aria-label={`Quantity ${quantity}`}>{quantity}</span><button type="button" disabled={checkoutBusy} onClick={() => onChangeQuantity(product.id, 1)} aria-label={`Add one ${product.name}`}><Plus size={15} /></button></div>
              </div>
              <strong>{money(product.price * quantity)}</strong>
            </article>
          ))}
        </section>
        <aside className="cart-payment-summary" aria-labelledby="cart-summary-title">
          <form id="checkout-form" onSubmit={(event) => { event.preventDefault(); onCheckout(address) }}>
          <h2>Delivery details</h2>
          <div className="address-fields">{Object.entries({ name: 'Full name', phone: 'Phone', line1: 'Address', line2: 'Address line 2 (optional)', city: 'City', state: 'State', postalCode: 'Postal code' }).map(([key, label]) => <label key={key}>{label}<input required={key !== 'line2'} maxLength={150} autoComplete={key === 'postalCode' ? 'postal-code' : key === 'name' ? 'name' : key === 'phone' ? 'tel' : 'off'} value={address[key]} disabled={!sessionReady || checkoutBusy || addressLoading || addressSaving} onChange={(event) => setAddress({ ...address, [key]: event.target.value })} /></label>)}</div>
          {sessionReady && (user ? <button className="address-save" type="button" onClick={saveAddress} disabled={checkoutBusy || addressLoading || addressSaving}>{addressSaving ? 'Saving…' : 'Save delivery details'}</button> : <p>Sign in to save your delivery details for next time.</p>)}
          <h2 id="cart-summary-title">Payment summary</h2>
          <div><span>Subtotal ({count} {count === 1 ? 'item' : 'items'})</span><strong>{money(total)}</strong></div>
          <p>Test payment only. No real payment or order will be processed.</p>
          <div className="cart-payment-total"><span>Subtotal</span><strong>{money(total)}</strong></div>
          <button className="cart-checkout" type="submit" disabled={!items.length || !sessionReady || checkoutBusy || addressLoading || addressSaving}>{checkoutBusy ? 'Opening checkout…' : 'Continue to test checkout'}</button>
          </form>
        </aside>
      </div>
    </main>
  )
}
