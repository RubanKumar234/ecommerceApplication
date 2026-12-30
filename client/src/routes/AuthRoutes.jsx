import { useEffect, useState } from 'react'
import SignInPage from '../pages/SignInPage'
import SignUpPage from '../pages/SignUpPage'
import HomePage from '../pages/HomePage'

export default function AuthRoutes() {
  const [path, setPath] = useState(window.location.pathname)
  useEffect(() => {
    const updatePath = () => setPath(window.location.pathname)
    window.addEventListener('popstate', updatePath)
    return () => window.removeEventListener('popstate', updatePath)
  }, [])
  const navigate = (event, destination) => {
    if (event && (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)) return
    if (event) event.preventDefault()
    window.history.pushState({}, '', destination)
    setPath(destination)
  }
  if (path === '/signin') return <SignInPage navigate={navigate} />
  if (path === '/signup') return <SignUpPage navigate={navigate} />
  return <HomePage navigate={navigate} path={path} />
}
