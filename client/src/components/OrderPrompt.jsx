import { useEffect, useRef } from 'react'
import { X } from 'lucide-react'

export default function OrderPrompt({ product, isCart, onClose, navigate }) {
  const dialogRef = useRef(null)

  useEffect(() => {
    const dialog = dialogRef.current
    dialog.showModal()
    return () => dialog.close()
  }, [])

  return (
    <dialog ref={dialogRef} className="order-dialog" onCancel={onClose}>
      <button className="dialog-close" type="button" onClick={onClose} aria-label="Close"><X size={20} /></button>
      <span className="dialog-icon">✳</span>
      <h2>Let’s get you signed in</h2>
      <p>To {isCart ? 'checkout your cart' : `order ${product.name}`}, sign in or create an account first.</p>
      <a className="dialog-primary" href="/signin" onClick={(event) => navigate(event, '/signin')}>Sign in</a>
      <a className="dialog-secondary" href="/signup" onClick={(event) => navigate(event, '/signup')}>Create an account</a>
      <small>Checkout is coming soon.</small>
    </dialog>
  )
}
