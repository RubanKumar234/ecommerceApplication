import { useEffect, useState } from 'react'

export default function OrdersPage({ user, navigate }) {
  const [orders, setOrders] = useState([])
  const [message, setMessage] = useState('Loading orders…')
  useEffect(() => {
    if (!user) return
    const controller = new AbortController()
    fetch('/api/orders', { signal: controller.signal })
      .then((response) => { if (!response.ok) throw new Error('Unable to load orders'); return response.json() })
      .then((data) => { setOrders(data); setMessage(data.length ? '' : 'You have no orders yet.') })
      .catch((error) => { if (error.name !== 'AbortError') setMessage(error.message) })
    return () => controller.abort()
  }, [user])
  return <main className="cart-page"><a className="cart-back" href="/" onClick={(event) => navigate(event, '/')}>← Continue shopping</a><div className="cart-page-heading"><h1>Your orders<span>.</span></h1></div>
    {!user ? <p>Please <a href="/signin" onClick={(event) => navigate(event, '/signin')}>sign in</a> to view your orders.</p> : <><p role="status">{message}</p><div className="order-list">{orders.map((order) => <article key={order._id} className="order-card"><h2>Order {order._id}</h2><p>{new Date(order.createdAt).toLocaleString()} · <strong>{order.status}</strong> · ₹{(order.amount / 100).toLocaleString('en-IN')}</p><ul>{order.items.map((item, index) => <li key={index}>{item.name} × {item.quantity}</li>)}</ul>{order.deliveryAddress && <p>Deliver to: {order.deliveryAddress.name}, {order.deliveryAddress.city}</p>}</article>)}</div></>}
  </main>
}
