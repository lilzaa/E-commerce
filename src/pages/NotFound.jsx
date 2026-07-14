import { Link } from 'react-router-dom'
import { Compass } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="container-app py-20 text-center">
      <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-primary-100 to-accent-100 flex items-center justify-center mx-auto mb-6">
        <Compass className="w-10 h-10 text-primary-500" />
      </div>
      <h1 className="font-display text-6xl font-bold gradient-text">404</h1>
      <p className="text-xl font-semibold text-ink-900 mt-2">Page not found</p>
      <p className="text-ink-500 mt-2 max-w-sm mx-auto">The page you're looking for doesn't exist or has been moved.</p>
      <Link to="/" className="btn-primary mt-6">Back to home</Link>
    </div>
  )
}
