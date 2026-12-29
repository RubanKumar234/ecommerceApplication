export default function AuthWrapper({ children }) {
  return (
    <div className="site">
      <header className="site-header">
        <div className="header-content">
          <a className="brand" href="/">
            Shop<span>Hub</span>
            <small>Explore <strong>more ✦</strong></small>
          </a>
          <p className="header-message">Everything you love, all in one place</p>
        </div>
      </header>

      <main className="auth-layout">
        <aside className="auth-intro">
          <div>
            <h1>Welcome to ShopHub</h1>
            <p>Sign in to discover great deals and keep track of your orders.</p>
          </div>
          <div className="shopping-art" aria-hidden="true">
            <div className="shopping-bag">✦</div>
            <span className="art-circle art-circle-one" />
            <span className="art-circle art-circle-two" />
          </div>
        </aside>
        <section className="auth-content">{children}</section>
      </main>

      <footer className="site-footer">ShopHub &nbsp; • &nbsp; Your everyday shopping destination</footer>
    </div>
  )
}
