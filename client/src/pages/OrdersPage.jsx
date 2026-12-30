import { useEffect, useState } from 'react'
import { Check } from 'lucide-react'

const stages = [
  { value: 'pending', label: 'Payment confirmed' },
  { value: 'processing', label: 'Processing' },
  { value: 'shipped', label: 'Shipped' },
  { value: 'delivered', label: 'Delivered' },
]

function DeliveryTracking({ order }) {
  if (order.status !== 'paid') return <p className="tracking-waiting">Delivery tracking will start after payment is captured. Payment: {order.status}.</p>
  const current = Math.max(0, stages.findIndex((stage) => stage.value === (order.deliveryStatus || 'pending')))
  return <section className="order-tracking" aria-label={`Delivery tracking for order ${order._id}`}>
    <div className="tracking-heading"><div><span className="tracking-eyebrow">YOUR ORDER JOURNEY</span><h3>Delivery roadmap</h3></div><span className="tracking-current">{stages[current].label}</span></div>
    <ol>{stages.map((stage, index) => {
      const event = (order.deliveryHistory || []).find((item) => item.status === stage.value)
      const state = index < current ? 'complete' : index === current ? 'current' : 'upcoming'
      return <li key={stage.value} className={state} aria-current={index === current ? 'step' : undefined}>
        <span className="tracking-dot" aria-hidden="true">{index < current ? <Check size={14} /> : index + 1}</span><span className="tracking-copy"><strong>{stage.label}</strong><small>{event ? new Date(event.updatedAt).toLocaleString() : index === current ? 'Current milestone' : index < current ? 'Completed' : 'Upcoming'}</small></span>
      </li>
    })}</ol>
    <p>Demo status, updated manually. No real delivery is arranged.</p>
  </section>
}

export default function OrdersPage({ user, navigate }) {
  const [orders, setOrders] = useState([])
  const [message, setMessage] = useState('Loading orders…')
  const [version, setVersion] = useState(0)
  useEffect(() => {
    if (!user) return
    const controller = new AbortController()
    fetch('/api/orders', { signal: controller.signal })
      .then((response) => { if (!response.ok) throw new Error('Unable to load orders'); return response.json() })
      .then((data) => { setOrders(data); setMessage(data.length ? '' : 'You have no orders yet.') })
      .catch((error) => { if (error.name !== 'AbortError') setMessage(error.message) })
    return () => controller.abort()
  }, [user, version])
  return <main className="cart-page"><a className="cart-back" href="/" onClick={(event) => navigate(event, '/')}>← Continue shopping</a><div className="cart-page-heading"><h1>Your orders<span>.</span></h1>{user && <button className="tracking-refresh" type="button" onClick={() => { setMessage('Refreshing orders…'); setVersion((value) => value + 1) }}>Refresh tracking</button>}</div>
    {!user ? <p>Please <a href="/signin" onClick={(event) => navigate(event, '/signin')}>sign in</a> to view your orders.</p> : <><p role="status">{message}</p><div className="order-list">{orders.map((order) => <article key={order._id} className="order-card"><h2>Order {order._id}</h2><p>{new Date(order.createdAt).toLocaleString()} · Payment: <strong>{order.status}</strong> · ₹{(order.amount / 100).toLocaleString('en-IN')}</p><ul>{order.items.map((item, index) => <li key={index}>{item.name} × {item.quantity}</li>)}</ul>{order.deliveryAddress && <p>Deliver to: {order.deliveryAddress.name}, {order.deliveryAddress.city}</p>}<DeliveryTracking order={order} /></article>)}</div></>}
  </main>
}
