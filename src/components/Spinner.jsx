import { Link } from 'react-router-dom'

export default function Spinner({ label = 'Loading...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 gap-3">
      <div className="w-10 h-10 border-3 border-ink-200 border-t-primary-500 rounded-full animate-spin" style={{ borderWidth: '3px' }} />
      <p className="text-sm text-ink-400">{label}</p>
    </div>
  )
}

export function EmptyState({ icon: Icon, title, message, actionLabel, actionTo }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      {Icon && <div className="w-16 h-16 rounded-full bg-ink-100 flex items-center justify-center mb-4"><Icon className="w-8 h-8 text-ink-400" /></div>}
      <h3 className="font-display text-xl font-bold text-ink-900">{title}</h3>
      <p className="text-ink-500 mt-1 max-w-sm">{message}</p>
      {actionLabel && actionTo && <Link to={actionTo} className="btn-primary mt-6">{actionLabel}</Link>}
    </div>
  )
}
