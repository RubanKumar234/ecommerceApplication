import { useEffect, useState } from 'react'
import { notify } from '../notifications'

export default function ProductReviews({ productId, user }) {
  const [reviews, setReviews] = useState([])
  const [rating, setRating] = useState('5')
  const [comment, setComment] = useState('')
  const [version, setVersion] = useState(0)
  useEffect(() => {
    const controller = new AbortController()
    fetch(`/api/reviews/${productId}`, { signal: controller.signal }).then((response) => { if (!response.ok) throw new Error('Unable to load reviews'); return response.json() }).then(setReviews).catch((error) => { if (error.name !== 'AbortError') notify.error(error.message, 'reviews') })
    return () => controller.abort()
  }, [productId, version])
  const submit = async (event) => {
    event.preventDefault()
    try {
      const response = await fetch(`/api/reviews/${productId}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ rating: Number(rating), comment }) })
      const result = await response.json()
      if (!response.ok) throw new Error(result.message)
      setComment('')
      notify.success('Review saved.', 'reviews')
      setVersion((value) => value + 1)
    } catch (error) { notify.error(error.message, 'reviews') }
  }
  return <section className="detail-section reviews"><h2>Customer reviews</h2>{reviews.length ? reviews.map((review) => <article key={review.id}><strong>{review.name} · {review.rating}/5</strong><p>{review.comment}</p></article>) : <p>No reviews yet.</p>}
    {user ? <form onSubmit={submit}><label>Rating <select value={rating} onChange={(event) => setRating(event.target.value)}>{[5, 4, 3, 2, 1].map((value) => <option key={value} value={value}>{value} / 5</option>)}</select></label><label>Your review<textarea required maxLength={500} value={comment} onChange={(event) => setComment(event.target.value)} /></label><button type="submit">Save review</button></form> : <p>Sign in to write a review.</p>}
  </section>
}
