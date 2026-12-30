import { useState } from 'react'
import { notify } from '../notifications'
import AdminOrders from '../components/AdminOrders'

const emptyProduct = { name: '', category: '', price: '', image: '', brand: '', color: '', tag: '' }
export default function AdminPage({ user, products, categories, onRefresh }) {
  const [form, setForm] = useState(emptyProduct)
  const [editing, setEditing] = useState(null)
  const [busy, setBusy] = useState(false)
  if (!user || !user.isAdmin) return <main className="cart-page"><h1>Admin access required</h1><p>Sign in with an administrator account.</p></main>
  const submit = async (event) => {
    event.preventDefault()
    setBusy(true)
    try {
      const response = await fetch(`/api/admin/products${editing ? `/${editing}` : ''}`, { method: editing ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...form, price: Number(form.price) }) })
      if (!response.ok) throw new Error((await response.json()).message || 'Unable to save product')
      await onRefresh()
      setForm(emptyProduct)
      setEditing(null)
      notify.success('Product saved.')
    } catch (error) { notify.error(error.message) } finally { setBusy(false) }
  }
  const remove = async (product) => {
    if (!window.confirm(`Remove ${product.name} from the catalog?`)) return
    setBusy(true)
    try {
      const response = await fetch(`/api/admin/products/${product.id}`, { method: 'DELETE' })
      if (!response.ok) throw new Error('Unable to remove product')
      await onRefresh()
      notify.success('Product removed.')
    } catch (error) { notify.error(error.message) } finally { setBusy(false) }
  }
  return <main className="cart-page"><div className="cart-page-heading"><h1>Manage products<span>.</span></h1></div><div className="admin-layout"><form className="admin-form" onSubmit={submit}><h2>{editing ? 'Edit product' : 'Add product'}</h2>
    {['name', 'brand', 'color', 'image', 'price', 'tag'].map((key) => <label key={key}>{key === 'image' ? 'Image URL' : key}<input required={key !== 'tag'} type={key === 'price' ? 'number' : key === 'image' ? 'url' : 'text'} min={key === 'price' ? '1' : undefined} step={key === 'price' ? '0.01' : undefined} value={form[key]} onChange={(event) => setForm({ ...form, [key]: event.target.value })} /></label>)}
    <label>Category<select required value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })}><option value="">Choose category</option>{categories.filter((category) => category.name !== 'All finds').map((category) => <option key={category.name}>{category.name}</option>)}</select></label>
    <button type="submit" disabled={busy}>Save product</button>{editing && <button type="button" onClick={() => { setEditing(null); setForm(emptyProduct) }}>Cancel editing</button>}</form>
    <section className="admin-products"><h2>Products</h2>{products.map((product) => <div key={product.id}><span>{product.name} · ₹{product.price.toLocaleString('en-IN')}</span><button type="button" disabled={busy} onClick={() => { setEditing(product.id); setForm(Object.fromEntries(Object.keys(emptyProduct).map((key) => [key, product[key] ?? '']))) }}>Edit</button><button type="button" disabled={busy} onClick={() => remove(product)}>Remove</button></div>)}</section></div><AdminOrders /></main>
}
