import { Link, useLocation } from 'react-router-dom'

export default function Breadcrumbs({ items = [] }) {
  const location = useLocation()
  return (
    <nav className="flex items-center gap-2 text-sm text-ink-500 mb-6">
      <Link to="/" className="hover:text-primary-600">Home</Link>
      {items.map((it, i) => (
        <span key={i} className="flex items-center gap-2">
          <span className="text-ink-300">/</span>
          {it.to ? <Link to={it.to} className="hover:text-primary-600">{it.label}</Link> : <span className="text-ink-800 font-medium">{it.label}</span>}
        </span>
      ))}
    </nav>
  )
}
