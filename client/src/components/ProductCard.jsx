import { Plus } from 'lucide-react'

export default function ProductCard({ product, onSelect, onAdd }) {
  return (
    <article className="product-card">
      <button className="product-image product-open" type="button" onClick={() => onSelect(product)} aria-label={`View details for ${product.name}`}>
        <img src={product.image} alt={product.name} loading="lazy" />
        <span className="product-tag">{product.tag}</span>
      </button>
      <div className="product-info">
        <p className="product-category">{product.brand} · {product.category} · {product.color}</p>
        <h3><button className="product-title" type="button" onClick={() => onSelect(product)}>{product.name}</button></h3>
        <div className="product-bottom"><strong>₹{product.price.toLocaleString('en-IN')}</strong><button type="button" onClick={() => onAdd(product)} aria-label={`Add ${product.name} to cart`}><Plus size={16} /> Add</button></div>
      </div>
    </article>
  )
}
