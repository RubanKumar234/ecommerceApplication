import { useState } from 'react'

export default function AuthForm({ mode, navigate }) {
  const isSignup = mode === 'signup'
  const [values, setValues] = useState({ name: '', email: '', password: '' })
  const [message, setMessage] = useState('')
  const [pending, setPending] = useState(false)
  const handleChange = (event) => {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
  }
  const submit = async (event) => {
    event.preventDefault()
    setMessage('')
    if (isSignup && values.password.length <= 8) {
      setMessage('Password must be more than 8 characters.')
      return
    }
    setPending(true)
    try {
      const response = await fetch(isSignup ? '/api/signup/register' : '/api/signin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      })
      const data = await response.json()
      if (!response.ok) {
        setMessage(data.message || 'Unable to complete your request.')
      } else if (isSignup) {
        setMessage('Account created. You can now sign in.')
      } else {
        navigate(null, '/')
      }
    } catch {
      setMessage('Unable to reach the server. Please try again.')
    } finally {
      setPending(false)
    }
  }
  return (
    <div className="auth-card">
      <h2>{isSignup ? 'Create an account' : 'Welcome back'}</h2>
      <p className="form-description">
        {isSignup ? 'Create your account to start shopping.' : 'Sign in to continue shopping.'}
      </p>
      <form onSubmit={submit}>
        {isSignup && (
          <label>
            Full name
            <input name="name" autoComplete="name" placeholder="Your name" value={values.name} onChange={handleChange} required />
          </label>
        )}
        <label>
          Email address
          <input name="email" type="email" autoComplete="email" placeholder="you@example.com" value={values.email} onChange={handleChange} required />
        </label>
        <label>
          Password
          <input name="password" type="password" autoComplete={isSignup ? 'new-password' : 'current-password'} placeholder="Enter your password" value={values.password} onChange={handleChange} required />
        </label>
        {isSignup && <p className="hint">Use more than 8 characters.</p>}
        {message && <p className="form-message" role="status">{message}</p>}
        <button type="submit" disabled={pending}>{pending ? (isSignup ? 'Creating account…' : 'Signing in…') : isSignup ? 'Create account' : 'Sign in'} <span aria-hidden="true">↗</span></button>
      </form>
      <p className="switch-page">{isSignup ? 'Already have an account?' : 'New around here?'}{' '}
        <a href={isSignup ? '/signin' : '/signup'} onClick={(event) => navigate(event, isSignup ? '/signin' : '/signup')}>{isSignup ? 'Sign in' : 'Create an account'} <span aria-hidden="true">→</span></a>
      </p>
    </div>
  )
}
