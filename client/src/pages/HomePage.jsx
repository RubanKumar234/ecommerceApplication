import { useEffect, useState } from 'react'
import { ArrowRight, Headphones, Home, Shirt, Smartphone, Sparkles, Watch } from 'lucide-react'
import ProductCard from '../components/ProductCard'
import ShopWrapper from '../wrappers/ShopWrapper'
import ProductFilters from '../components/ProductFilters'
import ProductDetails from '../components/ProductDetails'
import CartPanel from '../components/CartPanel'
import CartPage from './CartPage'
import OrdersPage from './OrdersPage'
import AdminPage from './AdminPage'
import { startPayment } from '../payment'
import { notify } from '../notifications'

const categoryIcons = { Electronics: Headphones, Fashion: Shirt, Home, Accessories: Watch, Mobiles: Smartphone }

export default function HomePage({ navigate, path }) {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([{ name: 'All finds', icon: Sparkles }])
  const [catalogStatus, setCatalogStatus] = useState('loading')
  const [slide, setSlide] = useState(0)
  const [cart, setCart] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('shophub-cart') || '[]')
      return Array.isArray(saved) ? saved.filter((item) => item && item.product && typeof item.product.id === 'string' && Number.isInteger(item.quantity) && item.quantity > 0 && item.quantity <= 99) : []
    } catch { return [] }
  })
  useEffect(() => {
    const controller = new AbortController()
    Promise.all(['/api/products', '/api/categories'].map((url) => fetch(url, { signal: controller.signal })
      .then((response) => { if (!response.ok) throw new Error('Catalog unavailable'); return response.json() })))
      .then(([data, categoryData]) => {
        setProducts(data)
        setCart((current) => current.flatMap((item) => {
          const product = data.find((entry) => entry.id === item.product.id)
          return product ? [{ product, quantity: item.quantity }] : []
        }))
        setCategories([{ name: 'All finds', icon: Sparkles }, ...categoryData.map(({ name }) => ({ name, icon: categoryIcons[name] || Sparkles }))])
        setCatalogStatus('ready')
      })
      .catch((error) => { if (error.name !== 'AbortError') setCatalogStatus('error') })
    return () => controller.abort()
  }, [])
  useEffect(() => {
    if (products.length < 2) return
    const timer = setInterval(() => setSlide((current) => (current + 1) % products.length), 4000)
    return () => clearInterval(timer)
  }, [products.length])
  const featured = products[slide]
  const [search, setSearch] = useState('')
  const [user, setUser] = useState(null)
  const [sessionReady, setSessionReady] = useState(false)
  useEffect(() => {
    const controller = new AbortController()
    fetch('/api/signin/session', { signal: controller.signal })
      .then((response) => response.ok ? response.json() : null)
      .then((data) => { if (data) setUser(data.user) })
      .catch((error) => { if (error.name !== 'AbortError') console.error('Unable to check session') })
      .finally(() => { if (!controller.signal.aborted) setSessionReady(true) })
    return () => controller.abort()
  }, [])
  const signOut = async () => {
    try {
      const response = await fetch('/api/signin/logout', { method: 'POST' })
      if (!response.ok) throw new Error('Sign out failed')
      setUser(null)
    } catch {
      notify.error('Unable to sign out. Please try again.')
    }
  }
  const [category, setCategory] = useState('All finds')
  const [filters, setFilters] = useState({})
  const [checkoutBusy, setCheckoutBusy] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState(null)
  const [buyNowItems, setBuyNowItems] = useState([])
  useEffect(() => {
    try { localStorage.setItem('shophub-cart', JSON.stringify(cart)) } catch { /* Storage may be disabled. */ }
  }, [cart])
  const addToCart = (product) => {
    setCart((current) => {
      const existing = current.find((item) => item.product.id === product.id)
      return existing
        ? current.map((item) => item.product.id === product.id ? { ...item, quantity: Math.min(99, item.quantity + 1) } : item)
        : [...current, { product, quantity: 1 }]
    })
  }
  const changeQuantity = (id, change) => setCart((current) => current
    .map((item) => item.product.id === id ? { ...item, quantity: Math.min(99, item.quantity + change) } : item)
    .filter((item) => item.quantity > 0))
  const checkout = (items, deliveryAddress, clearCart = false) => {
    if (checkoutBusy || !items.length) return
    setCheckoutBusy(true)
    startPayment(items, deliveryAddress, (error, result) => {
      if (error) {
        notify.error(error.message)
      } else if (result.status === 'paid') {
        if (clearCart) setCart((current) => current.map((item) => {
          const purchased = items.find((line) => line.product.id === item.product.id)
          return purchased ? { ...item, quantity: item.quantity - purchased.quantity } : item
        }).filter((item) => item.quantity > 0))
        else setBuyNowItems([])
        notify.success(`Test payment successful. Order ${result.orderId}. No real order will be fulfilled.`)
      } else {
        notify.info(`Test payment authorized and awaiting capture. Order ${result.orderId}. Your cart is unchanged.`)
      }
      setCheckoutBusy(false)
    })
  }
  const startOrder = (product) => {
    setSelectedProduct(null)
    setBuyNowItems([{ product, quantity: 1 }])
    navigate(null, '/checkout')
  }
  const refreshProducts = async () => {
    const response = await fetch('/api/products')
    if (!response.ok) throw new Error('Unable to refresh products')
    const data = await response.json()
    setProducts(data)
    setCart((current) => current.flatMap((item) => {
      const product = data.find((entry) => entry.id === item.product.id)
      return product ? [{ product, quantity: item.quantity }] : []
    }))
  }
  const categoryProducts = products.filter((product) => category === 'All finds' || product.category === category)
  const visibleProducts = categoryProducts.filter((product) => {
    const matchesSearch = `${product.name} ${product.category} ${product.brand}`.toLowerCase().includes(search.trim().toLowerCase())
    const matchesFilters = Object.entries(filters).every(([key, value]) => {
      if (!value) return true
      if (key === 'minPrice') return product.price >= Number(value)
      if (key === 'maxPrice') return product.price <= Number(value)
      return Array.isArray(product[key]) ? product[key].includes(value) : product[key] === value
    })
    return matchesSearch && matchesFilters
  })
  const selectCategory = (name) => {
    setCategory(name)
    setFilters({})
  }

  return (
    <ShopWrapper navigate={navigate} search={search} onSearch={setSearch} user={user} onSignOut={signOut} cartCount={cart.reduce((sum, item) => sum + item.quantity, 0)}>
      {path === '/cart' ? <CartPage key={user?.id || "guest"} user={user} items={cart} onChangeQuantity={changeQuantity} navigate={navigate} sessionReady={sessionReady} checkoutBusy={checkoutBusy} onCheckout={(address) => checkout(cart, address, true)} /> : path === '/checkout' ? <CartPage key={user?.id || "guest"} user={user} items={buyNowItems} onChangeQuantity={(id, change) => setBuyNowItems((current) => current.map((item) => item.product.id === id ? { ...item, quantity: Math.min(99, item.quantity + change) } : item).filter((item) => item.quantity > 0))} navigate={navigate} sessionReady={sessionReady} checkoutBusy={checkoutBusy} onCheckout={(address) => checkout(buyNowItems, address)} /> : path === '/orders' ? <OrdersPage user={user} navigate={navigate} /> : path === '/admin' ? <AdminPage user={user} products={products} categories={categories} onRefresh={refreshProducts} /> : <main className="store-main">
        <nav className="category-nav" aria-label="Product categories">
          {categories.map(({ name, icon: Icon }) => <button className={category === name ? 'category active' : 'category'} type="button" key={name} onClick={() => selectCategory(name)}><span><Icon size={21} /></span>{name}</button>)}
        </nav>
        <section className="store-hero">
          <div className="hero-copy"><span className="hero-kicker">THE GOOD STUFF, ALL IN ONE PLACE <b>✳</b></span><h1>Find your<br /><em>happy</em> place.</h1><p>Little things, big joy. Discover everyday favorites made for the way you live.</p><a href="#products">Explore the collection <ArrowRight size={18} /></a></div>
          <div className="hero-image" role="img" aria-label={featured ? featured.name : "A selection of everyday products"} style={featured ? { backgroundImage: `url("${featured.image}")` } : undefined}><div className="hero-stamp">GOOD<br />FINDS <span>✳</span></div><div className="hero-caption">{featured ? featured.category : "YOUR NEXT FAVORITE"}<br /><strong>{featured ? featured.name : "IS RIGHT HERE."}</strong></div></div>
          {featured && <span className="hero-number">{String(slide + 1).padStart(2, "0")} / {String(products.length).padStart(2, "0")}</span>}
        </section>
        <div className="store-perks"><span>✳ &nbsp; DISCOVER SOMETHING NEW</span><span>✳ &nbsp; EVERYDAY ESSENTIALS</span><span>✳ &nbsp; GOOD FINDS AWAIT</span><span>✳ &nbsp; MADE FOR YOUR EVERYDAY</span></div>
        <section className="products-section" id="products">
          <div className="section-heading"><div><p className="section-kicker">A LITTLE SOMETHING FOR EVERYONE</p><h2>Good finds, just for you<span>.</span></h2><p>Take a look around. You might find something you love.</p></div><span className="collection-label">THE SHOPHUB EDIT &nbsp; ↗</span></div>
          <div className="collection-tabs">{categories.map(({ name }) => <button type="button" key={name} className={category === name ? 'selected' : ''} onClick={() => selectCategory(name)}>{name}</button>)}</div>
          <div className="catalog-layout">
            <aside className="filters-sidebar"><ProductFilters category={category} products={categoryProducts} filters={filters} onChange={(key, value) => setFilters((current) => ({ ...current, [key]: value }))} onClear={() => setFilters({})} /></aside>
            <div className="catalog-results">
              <p className="sample-note">Collection · {visibleProducts.length} {visibleProducts.length === 1 ? 'item' : 'items'}</p>
              {catalogStatus === "loading" ? <p className="empty-products">Loading products…</p> : catalogStatus === "error" ? <p className="empty-products" role="alert">Unable to load products. Please try again later.</p> : visibleProducts.length ? <div className="products-grid">{visibleProducts.map((product) => <ProductCard product={product} key={product.id} onSelect={setSelectedProduct} onAdd={addToCart} />)}</div> : <p className="empty-products">No products found. Try another search or category.</p>}
            </div>
          </div>
        </section>
      </main>}
      {selectedProduct && <ProductDetails product={selectedProduct} user={user} onClose={() => setSelectedProduct(null)} onAdd={(product) => { addToCart(product); setSelectedProduct(null) }} onOrder={startOrder} />}
      {path !== '/cart' && path !== '/checkout' && <CartPanel items={cart} onChangeQuantity={changeQuantity} onCheckout={() => navigate(null, '/cart')} />}
    </ShopWrapper>
  )
}
