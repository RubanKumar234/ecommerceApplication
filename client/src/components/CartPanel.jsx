import { useState } from 'react'
import { Minus, Plus, ShoppingBag, X } from 'lucide-react'

export default function CartPanel({ items, onChangeQuantity, onCheckout }) {
  const [expanded, setExpanded] = useState(false)
  const count = items.reduce((total, item) => total + item.quantity, 0)
  const total = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0)

  if (!count) return null

  return (
    <div className="cart-panel">
      {expanded && (
        <div className="cart-contents" id="cart-contents">
          <div className="cart-heading"><strong>Your cart</strong><button type="button" onClick={() => setExpanded(false)} aria-label="Close cart"><X size={18} /></button></div>
          {items.map(({ product, quantity }) => (
            <div className="cart-item" key={product.id}>
              <img src={product.image} alt="" />
              <div><strong>{product.name}</strong><span>₹{product.price.toLocaleString('en-IN')} each</span></div>
              <div className="quantity-controls">
                <button type="button" onClick={() => onChangeQuantity(product.id, -1)} aria-label={`Remove one ${product.name}`}><Minus size={14} /></button>
                <span>{quantity}</span>
                <button type="button" onClick={() => onChangeQuantity(product.id, 1)} aria-label={`Add one ${product.name}`}><Plus size={14} /></button>
              </div>
            </div>
          ))}
          <button className="cart-checkout" type="button" onClick={onCheckout}>Continue to checkout</button>
        </div>
      )}
      <button className="cart-summary" type="button" onClick={() => setExpanded(!expanded)} aria-expanded={expanded} aria-controls="cart-contents">
        <span className="cart-count"><ShoppingBag size={22} /><span><small>YOUR CART</small><strong>{count} {count === 1 ? 'item' : 'items'}</strong></span></span>
        <span className="cart-total"><small>TOTAL AMOUNT</small><strong>₹{total.toLocaleString('en-IN')}</strong></span>
      </button>
    </div>
  )
}
