import { useState } from 'react'
import { ChevronDown, CircleUserRound, ShoppingBag, Search } from 'lucide-react'

export default function ShopWrapper({ children, navigate, search, onSearch, user, onSignOut, cartCount }) {
  const [profileOpen, setProfileOpen] = useState(false)

  return (
    <div className="store">
      <div className="store-announcement">DEMO STORE <span>✳</span> TEST PAYMENTS ONLY — NO REAL ORDERS</div>
      <header className="store-header">
        <a className="store-brand" href="/" onClick={(event) => navigate(event, '/')}>shop<span>hub</span><b>.</b></a>
        <label className="store-search">
          <Search size={19} aria-hidden="true" />
          <span className="visually-hidden">Search products</span>
          <input value={search} onChange={(event) => onSearch(event.target.value)} placeholder="Search for products, brands and more" />
        </label>
        <div className="header-actions">
          <div className="profile-container">
            <button className="profile-button" type="button" aria-expanded={profileOpen} aria-controls="profile-menu" onClick={() => setProfileOpen(!profileOpen)}>
              <CircleUserRound size={24} /> <span>Account</span> <ChevronDown size={15} />
            </button>
            {profileOpen && (
              <div className="profile-menu" id="profile-menu">
                {user ? (
                  <>
                    <strong>Hello, {user.name}!</strong>
                    <p>{user.email}</p>
                    <a href="/orders" onClick={(event) => { setProfileOpen(false); navigate(event, '/orders') }}>My orders</a>
                    {user.isAdmin && <a href="/admin" onClick={(event) => { setProfileOpen(false); navigate(event, '/admin') }}>Manage products</a>}
                    <button className="profile-signout" type="button" onClick={onSignOut}>Sign out</button>
                  </>
                ) : (
                  <>
                    <strong>Hello there!</strong>
                    <p>Sign in for a better shopping experience.</p>
                    <a href="/signin" onClick={(event) => navigate(event, '/signin')}>Sign in</a>
                    <div className="profile-signup">New here? <a href="/signup" onClick={(event) => navigate(event, '/signup')}>Create account</a></div>
                  </>
                )}
              </div>
            )}
          </div>
          <a className="header-bag" href="/cart" onClick={(event) => navigate(event, '/cart')} aria-label={`Cart, ${cartCount} items`}><ShoppingBag size={22} /><span>Cart ({cartCount})</span></a>
        </div>
      </header>
      {children}
      <footer className="store-footer"><a className="store-brand" href="/">shop<span>hub</span><b>.</b></a><p>Good finds. Better days.</p><small>© {new Date().getFullYear()} ShopHub</small></footer>
    </div>
  )
}
