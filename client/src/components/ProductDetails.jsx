import { useEffect, useRef } from 'react'
import { ArrowLeft, ShoppingBag } from 'lucide-react'
import ProductReviews from './ProductReviews'
import { ToastContainer } from 'react-toastify'

const labels = {
  brand: 'Brand', color: 'Color', category: 'Category', type: 'Product type',
  connectivity: 'Connectivity', material: 'Material', model: 'Style', gender: 'Gender',
  size: 'Available sizes', ram: 'RAM', storage: 'Storage',
}

export default function ProductDetails({ product, user, onClose, onAdd, onOrder }) {
  const dialogRef = useRef(null)

  useEffect(() => {
    const dialog = dialogRef.current
    dialog.showModal()
    return () => dialog.close()
  }, [])

  return (
    <dialog ref={dialogRef} className="product-dialog" onCancel={onClose} aria-labelledby="detail-title">
      <ToastContainer containerId="reviews" position="top-right" autoClose={5000} pauseOnHover={false} pauseOnFocusLoss={false} />
      <div className="detail-header">
        <button type="button" onClick={onClose}><ArrowLeft size={19} /> Back to shopping</button>
        <span>shophub<span className="detail-dot">.</span></span>
      </div>
      <div className="detail-layout">
        <div className="detail-gallery">
          <img src={product.image} alt={product.name} />
          <div className="detail-actions">
            <button type="button" className="detail-add" onClick={() => onAdd(product)}><ShoppingBag size={18} /> Add to cart</button>
            <button type="button" className="detail-buy" onClick={() => onOrder(product)}>Buy now</button>
          </div>
        </div>
        <div className="detail-content">
          <p className="detail-breadcrumb">Home / {product.category} / {product.name}</p>
          <p className="detail-brand">{product.brand}</p>
          <h1 id="detail-title">{product.name}</h1>
          <p className="detail-price">₹{product.price.toLocaleString('en-IN')}</p>
          <p className="detail-disclaimer">Sample product and price for demonstration.</p>
          <div className="detail-section">
            <h2>Product details</h2>
            <p>Explore this {product.color.toLowerCase()} {product.name.toLowerCase()} from our sample {product.category.toLowerCase()} collection.</p>
          </div>
          <div className="detail-section">
            <h2>Specifications</h2>
            <dl className="specifications">
              {Object.entries(labels).map(([key, label]) => product[key] && (
                <div key={key}><dt>{label}</dt><dd>{Array.isArray(product[key]) ? product[key].join(', ') : product[key]}</dd></div>
              ))}
            </dl>
          </div>
          <p className="detail-disclaimer">Specifications are illustrative and will be replaced when the product catalog is connected.</p>
          <ProductReviews productId={product.id} user={user} />
        </div>
      </div>
    </dialog>
  )
}
