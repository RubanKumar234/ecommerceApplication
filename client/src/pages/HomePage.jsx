import { useEffect, useState } from 'react'
import { ArrowRight, Headphones, Home, Shirt, Smartphone, Sparkles, Watch } from 'lucide-react'
import ProductCard from '../components/ProductCard'
import OrderPrompt from '../components/OrderPrompt'
import ShopWrapper from '../wrappers/ShopWrapper'
import ProductFilters from '../components/ProductFilters'
import ProductDetails from '../components/ProductDetails'
import CartPanel from '../components/CartPanel'

const categories = [
  { name: 'All finds', icon: Sparkles },
  { name: 'Electronics', icon: Headphones },
  { name: 'Fashion', icon: Shirt },
  { name: 'Home', icon: Home },
  { name: 'Accessories', icon: Watch },
  { name: 'Mobiles', icon: Smartphone },
]

// Sample products until a catalog API is available.
const sampleProducts = [
  { id: 1, name: 'Everyday wireless headphones', category: 'Electronics', price: 2499, tag: 'BESTSELLER', image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=700&q=80' },
  { id: 2, name: 'Classic canvas sneakers', category: 'Fashion', price: 1799, tag: 'NEW ARRIVAL', image: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=700&q=80' },
  { id: 3, name: 'Minimal ceramic table lamp', category: 'Home', price: 1999, tag: 'FAVORITE', image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=700&q=80' },
  { id: 4, name: 'The everyday wristwatch', category: 'Accessories', price: 3299, tag: 'POPULAR', image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=700&q=80' },
  { id: 5, name: 'Portable bluetooth speaker', category: 'Electronics', price: 1599, tag: 'TOP PICK', image: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=700&q=80' },
  { id: 6, name: 'Everyday carry backpack', category: 'Fashion', price: 2199, tag: 'NEW ARRIVAL', image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=700&q=80' },
  { id: 7, name: 'Compact digital camera', category: 'Electronics', price: 8999, tag: 'TOP PICK', image: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=700&q=80' },
  { id: 8, name: 'Wireless earbuds', category: 'Electronics', price: 1899, tag: 'POPULAR', image: 'https://images.unsplash.com/photo-1606220588913-b3aacb4d2f46?auto=format&fit=crop&w=700&q=80' },
  { id: 9, name: 'Instant print camera', category: 'Electronics', price: 6499, tag: 'FAVORITE', image: 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=700&q=80' },
  { id: 10, name: 'Smart home speaker', category: 'Electronics', price: 3999, tag: 'POPULAR', image: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=700&q=80' },
  { id: 11, name: 'Over-ear headphones', category: 'Electronics', price: 2999, tag: 'TOP PICK', image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=700&q=80' },
  { id: 12, name: 'Bluetooth mini speaker', category: 'Electronics', price: 1299, tag: 'FAVORITE', image: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=700&q=80' },
  { id: 13, name: 'Classic denim jacket', category: 'Fashion', price: 2499, tag: 'POPULAR', image: 'https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=700&q=80' },
  { id: 14, name: 'Everyday cotton shirt', category: 'Fashion', price: 999, tag: 'FAVORITE', image: 'https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&w=700&q=80' },
  { id: 15, name: 'Relaxed fit jeans', category: 'Fashion', price: 1599, tag: 'TOP PICK', image: 'https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=700&q=80' },
  { id: 16, name: 'Classic white sneakers', category: 'Fashion', price: 1999, tag: 'POPULAR', image: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=700&q=80' },
  { id: 17, name: 'Weekend travel bag', category: 'Fashion', price: 2799, tag: 'NEW ARRIVAL', image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=700&q=80' },
  { id: 18, name: 'Everyday casual shirt', category: 'Fashion', price: 1199, tag: 'FAVORITE', image: 'https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&w=700&q=80' },
  { id: 19, name: 'Cozy cushion cover', category: 'Home', price: 599, tag: 'FAVORITE', image: 'https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?auto=format&fit=crop&w=700&q=80' },
  { id: 20, name: 'Indoor planter', category: 'Home', price: 899, tag: 'POPULAR', image: 'https://images.unsplash.com/photo-1485955900006-10f4d324d411?auto=format&fit=crop&w=700&q=80' },
  { id: 21, name: 'Ceramic coffee mug', category: 'Home', price: 499, tag: 'TOP PICK', image: 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=700&q=80' },
  { id: 22, name: 'Bedside reading lamp', category: 'Home', price: 1699, tag: 'POPULAR', image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=700&q=80' },
  { id: 23, name: 'Decorative plant pot', category: 'Home', price: 799, tag: 'NEW ARRIVAL', image: 'https://images.unsplash.com/photo-1485955900006-10f4d324d411?auto=format&fit=crop&w=700&q=80' },
  { id: 24, name: 'Everyday tea mug', category: 'Home', price: 399, tag: 'FAVORITE', image: 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=700&q=80' },
  { id: 25, name: 'Soft woven cushion', category: 'Home', price: 749, tag: 'TOP PICK', image: 'https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?auto=format&fit=crop&w=700&q=80' },
  { id: 26, name: 'Classic sunglasses', category: 'Accessories', price: 1299, tag: 'POPULAR', image: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=700&q=80' },
  { id: 27, name: 'Leather wallet', category: 'Accessories', price: 899, tag: 'TOP PICK', image: 'https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=700&q=80' },
  { id: 28, name: 'Minimal wristwatch', category: 'Accessories', price: 2799, tag: 'FAVORITE', image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=700&q=80' },
  { id: 29, name: 'Round sunglasses', category: 'Accessories', price: 1099, tag: 'NEW ARRIVAL', image: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=700&q=80' },
  { id: 30, name: 'Slim card wallet', category: 'Accessories', price: 699, tag: 'POPULAR', image: 'https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=700&q=80' },
  { id: 31, name: 'Everyday analog watch', category: 'Accessories', price: 1999, tag: 'TOP PICK', image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=700&q=80' },
  { id: 32, name: 'Weekend sunglasses', category: 'Accessories', price: 999, tag: 'FAVORITE', image: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=700&q=80' },
  { id: 33, name: 'Everyday smartphone', category: 'Mobiles', price: 14999, tag: 'POPULAR', image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=700&q=80' },
  { id: 34, name: 'Compact smartphone', category: 'Mobiles', price: 12999, tag: 'TOP PICK', image: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?auto=format&fit=crop&w=700&q=80' },
  { id: 35, name: 'Pro smartphone', category: 'Mobiles', price: 29999, tag: 'NEW ARRIVAL', image: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?auto=format&fit=crop&w=700&q=80' },
  { id: 36, name: 'Large display smartphone', category: 'Mobiles', price: 18999, tag: 'POPULAR', image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=700&q=80' },
  { id: 37, name: 'Camera smartphone', category: 'Mobiles', price: 24999, tag: 'FAVORITE', image: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?auto=format&fit=crop&w=700&q=80' },
  { id: 38, name: 'Essential smartphone', category: 'Mobiles', price: 9999, tag: 'TOP PICK', image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=700&q=80' },
  { id: 39, name: 'Premium smartphone', category: 'Mobiles', price: 34999, tag: 'NEW ARRIVAL', image: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?auto=format&fit=crop&w=700&q=80' },
  { id: 40, name: 'Everyday 5G smartphone', category: 'Mobiles', price: 16999, tag: 'POPULAR', image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=700&q=80' },
]

// These are illustrative attributes for the sample catalog, not live inventory.
const attributes = {
  1: ['Soundfield', 'Yellow', 'Headphones', 'Wireless'], 5: ['Soundfield', 'Black', 'Speaker', 'Bluetooth'],
  7: ['Lumina', 'Black', 'Camera', 'Wired'], 8: ['Soundfield', 'White', 'Earbuds', 'Wireless'],
  9: ['Lumina', 'Brown', 'Camera', 'Wired'], 10: ['Soundfield', 'Black', 'Speaker', 'Wi-Fi'],
  11: ['Soundfield', 'Yellow', 'Headphones', 'Wireless'], 12: ['Soundfield', 'Black', 'Speaker', 'Bluetooth'],
  2: ['Daywear', 'White', 'Sneakers', 'Unisex'], 6: ['Daywear', 'Black', 'Backpack', 'Unisex'],
  13: ['Daywear', 'Blue', 'Jacket', 'Unisex', ['S', 'M', 'L']],
  14: ['Daywear', 'White', 'Shirt', 'Men', ['M', 'L', 'XL']],
  15: ['Daywear', 'Blue', 'Jeans', 'Women', ['S', 'M', 'L']],
  16: ['Daywear', 'White', 'Sneakers', 'Unisex'], 17: ['Daywear', 'Black', 'Bag', 'Unisex'],
  18: ['Daywear', 'White', 'Shirt', 'Men', ['S', 'M', 'L']],
  3: ['Haven', 'White', 'Lamp', 'Ceramic'], 19: ['Haven', 'White', 'Cushion', 'Cotton'],
  20: ['Haven', 'Green', 'Planter', 'Ceramic'], 21: ['Haven', 'White', 'Mug', 'Ceramic'],
  22: ['Haven', 'White', 'Lamp', 'Ceramic'], 23: ['Haven', 'Green', 'Planter', 'Ceramic'],
  24: ['Haven', 'White', 'Mug', 'Ceramic'], 25: ['Haven', 'White', 'Cushion', 'Cotton'],
  4: ['Vista', 'White', 'Watch', 'Metal'], 26: ['Vista', 'Black', 'Sunglasses', 'Plastic'],
  27: ['Vista', 'Brown', 'Wallet', 'Leather'], 28: ['Vista', 'White', 'Watch', 'Metal'],
  29: ['Vista', 'Black', 'Sunglasses', 'Plastic'], 30: ['Vista', 'Brown', 'Wallet', 'Leather'],
  31: ['Vista', 'White', 'Watch', 'Metal'], 32: ['Vista', 'Black', 'Sunglasses', 'Plastic'],
  33: ['Nova', 'Black', '4 GB', '128 GB'], 34: ['Nova', 'Black', '4 GB', '64 GB'],
  35: ['Orbit', 'Black', '8 GB', '256 GB'], 36: ['Nova', 'Black', '6 GB', '128 GB'],
  37: ['Orbit', 'Black', '8 GB', '128 GB'], 38: ['Nova', 'Black', '4 GB', '64 GB'],
  39: ['Orbit', 'Black', '12 GB', '256 GB'], 40: ['Nova', 'Black', '6 GB', '128 GB'],
}

const products = sampleProducts.map((product) => {
  const [brand, color, first, second, size] = attributes[product.id]
  const details = product.category === 'Fashion' ? { model: first, gender: second, size }
    : product.category === 'Mobiles' ? { ram: first, storage: second }
      : product.category === 'Electronics' ? { type: first, connectivity: second }
        : { type: first, material: second }
  return { ...product, brand, color, ...details }
})

export default function HomePage({ navigate }) {
  const [search, setSearch] = useState('')
  const [user, setUser] = useState(null)
  const [sessionReady, setSessionReady] = useState(false)
  const [checkoutMessage, setCheckoutMessage] = useState('')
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
      setCheckoutMessage('Unable to sign out. Please try again.')
    }
  }
  const [category, setCategory] = useState('All finds')
  const [filters, setFilters] = useState({})
  const [orderProduct, setOrderProduct] = useState(null)
  const [orderingCart, setOrderingCart] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState(null)
  const [cart, setCart] = useState([])
  const addToCart = (product) => {
    setCart((current) => {
      const existing = current.find((item) => item.product.id === product.id)
      return existing
        ? current.map((item) => item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item)
        : [...current, { product, quantity: 1 }]
    })
  }
  const changeQuantity = (id, change) => setCart((current) => current
    .map((item) => item.product.id === id ? { ...item, quantity: item.quantity + change } : item)
    .filter((item) => item.quantity > 0))
  const startOrder = (product) => {
    if (!sessionReady) return
    if (user) {
      setSelectedProduct(null)
      setCheckoutMessage('Checkout is not available yet.')
      return
    }
    setOrderingCart(false)
    setSelectedProduct(null)
    setOrderProduct(product)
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
    <ShopWrapper navigate={navigate} search={search} onSearch={setSearch} user={user} onSignOut={signOut}>
      <main className="store-main">
        <nav className="category-nav" aria-label="Product categories">
          {categories.map(({ name, icon: Icon }) => <button className={category === name ? 'category active' : 'category'} type="button" key={name} onClick={() => selectCategory(name)}><span><Icon size={21} /></span>{name}</button>)}
        </nav>
        <section className="store-hero">
          <div className="hero-copy"><span className="hero-kicker">THE GOOD STUFF, ALL IN ONE PLACE <b>✳</b></span><h1>Find your<br /><em>happy</em> place.</h1><p>Little things, big joy. Discover everyday favorites made for the way you live.</p><a href="#products">Explore the collection <ArrowRight size={18} /></a></div>
          <div className="hero-image" role="img" aria-label="A selection of colorful everyday products"><div className="hero-stamp">GOOD<br />FINDS <span>✳</span></div><div className="hero-caption">YOUR NEXT FAVORITE<br /><strong>IS RIGHT HERE.</strong></div></div>
          <span className="hero-number">01 / 03</span>
        </section>
        <div className="store-perks"><span>✳ &nbsp; DISCOVER SOMETHING NEW</span><span>✳ &nbsp; EVERYDAY ESSENTIALS</span><span>✳ &nbsp; GOOD FINDS AWAIT</span><span>✳ &nbsp; MADE FOR YOUR EVERYDAY</span></div>
        <section className="products-section" id="products">
          <div className="section-heading"><div><p className="section-kicker">A LITTLE SOMETHING FOR EVERYONE</p><h2>Good finds, just for you<span>.</span></h2><p>Take a look around. You might find something you love.</p></div><span className="collection-label">THE SHOPHUB EDIT &nbsp; ↗</span></div>
          <div className="collection-tabs">{categories.map(({ name }) => <button type="button" key={name} className={category === name ? 'selected' : ''} onClick={() => selectCategory(name)}>{name}</button>)}</div>
          <div className="catalog-layout">
            <aside className="filters-sidebar"><ProductFilters category={category} products={categoryProducts} filters={filters} onChange={(key, value) => setFilters((current) => ({ ...current, [key]: value }))} onClear={() => setFilters({})} /></aside>
            <div className="catalog-results">
              <p className="sample-note">Sample collection · {visibleProducts.length} {visibleProducts.length === 1 ? 'item' : 'items'}</p>
              {visibleProducts.length ? <div className="products-grid">{visibleProducts.map((product) => <ProductCard product={product} key={product.id} onSelect={setSelectedProduct} onAdd={addToCart} />)}</div> : <p className="empty-products">No products found. Try another search or category.</p>}
            </div>
          </div>
        </section>
      </main>
      {selectedProduct && <ProductDetails product={selectedProduct} onClose={() => setSelectedProduct(null)} onAdd={(product) => { addToCart(product); setSelectedProduct(null) }} onOrder={startOrder} />}
      <CartPanel items={cart} onChangeQuantity={changeQuantity} onCheckout={() => { if (!sessionReady) return; if (user) { setCheckoutMessage('Checkout is not available yet.'); return }; setOrderingCart(true); setOrderProduct(cart[0].product) }} />
      {orderProduct && <OrderPrompt product={orderProduct} isCart={orderingCart} onClose={() => setOrderProduct(null)} navigate={navigate} />}
      {checkoutMessage && <div className="checkout-notice" role="status">{checkoutMessage}<button type="button" onClick={() => setCheckoutMessage('')}>Close</button></div>}
    </ShopWrapper>
  )
}
