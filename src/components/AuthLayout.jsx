import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Star, Quote } from 'lucide-react'

export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="min-h-[calc(100vh-5rem)] grid lg:grid-cols-2">
      {/* Form side */}
      <div className="flex items-center justify-center p-6 lg:p-12">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
          <div className="flex items-center gap-2 mb-8">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-white font-bold text-lg">N</div>
            <span className="font-display text-xl font-bold">Noor</span>
          </div>
          <h1 className="font-display text-3xl font-bold mb-2">{title}</h1>
          <p className="text-ink-500 mb-8">{subtitle}</p>
          {children}
          {footer && <p className="text-sm text-ink-500 mt-6 text-center">{footer}</p>}
        </motion.div>
      </div>

      {/* Visual side */}
      <div className="hidden lg:flex relative bg-ink-900 overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary-500/30 rounded-full blur-3xl animate-pulse-slow" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent-500/30 rounded-full blur-3xl animate-pulse-slow" />
        </div>
        <div className="relative z-10 flex flex-col justify-center p-12 text-white">
          <Quote className="w-10 h-10 text-primary-400 mb-4" />
          <p className="font-display text-3xl font-bold leading-snug text-balance">
            "The cleanest shopping experience I've had in years. Everything just works."
          </p>
          <div className="flex items-center gap-3 mt-6">
            <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=reviewer" alt="" className="w-12 h-12 rounded-full bg-white/10" />
            <div>
              <p className="font-semibold">Maya Rao</p>
              <p className="text-sm text-ink-400">Verified buyer</p>
            </div>
          </div>
          <div className="flex items-center gap-1 mt-8">
            {[1, 2, 3, 4, 5].map((n) => <Star key={n} className="w-5 h-5 fill-amber-400 text-amber-400" />)}
            <span className="ml-2 text-sm text-ink-300">4.8 / 5 from 12,000+ reviews</span>
          </div>
        </div>
      </div>
    </div>
  )
}
