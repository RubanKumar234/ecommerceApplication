import { useEffect, useState } from 'react'
import { notify } from '../notifications'

const nextStatus = { pending: 'processing', processing: 'shipped', shipped: 'delivered' }
const labels = { pending: 'Pending', processing: 'Processing', shipped: 'Shipped', delivered: 'Delivered' }

export default function AdminOrders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(null)
  const [loadError, setLoadError] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    fetch('/api/admin/orders', { signal: controller.signal })
      .then((response) => { if (!response.ok) throw new Error('Unable to load orders'); return response.json() })
      .then(setOrders)
      .catch((error) => { if (error.name !== 'AbortError') setLoadError(error.message) })
      .finally(() => { if (!controller.signal.aborted) setLoading(false) })
    return () => controller.abort()
  }, [])

  const advance = async (order) => {
    const status = nextStatus[order.deliveryStatus || 'pending']
    if (!status) return
    setBusy(order._id)
    try {
      const response = await fetch(`/api/admin/orders/${order._id}/delivery`, {
        method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Unable to update order')
      setOrders((current) => current.map((item) => item._id === order._id ? data : item))
      notify.success(`Order marked ${labels[status].toLowerCase()}.`)
    } catch (error) {
      notify.error(error.message)
    } finally {
      setBusy(null)
    }
  }

  return <section className="admin-order-section"><h2>Order tracking</h2><p>Demo tracking is updated manually for paid orders.</p>
    {loading ? <p>Loading orders…</p> : loadError ? <p role="alert">{loadError}</p> : !orders.length ? <p>No paid orders yet.</p> : orders.map((order) => {
      const current = order.deliveryStatus || 'pending'
      const next = nextStatus[current]
      return <article className="admin-order" key={order._id}><div><strong>Order {order._id}</strong><p>{order.items.map((item) => `${item.name} × ${item.quantity}`).join(', ')}</p><span>Delivery: {labels[current]}</span></div>{next && <button type="button" disabled={busy !== null} onClick={() => advance(order)}>{busy === order._id ? 'Saving…' : `Mark ${labels[next]}`}</button>}</article>
    })}
  </section>
}
