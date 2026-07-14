import { AnimatePresence, motion } from 'framer-motion'
import { CheckCircle, XCircle, Info, X } from 'lucide-react'
import { useToastStore } from '../store'

const icons = { success: CheckCircle, error: XCircle, info: Info }
const colors = { success: 'text-emerald-500', error: 'text-rose-500', info: 'text-accent-500' }

export default function Toaster() {
  const { toasts, remove } = useToastStore()
  return (
    <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-2 max-w-sm">
      <AnimatePresence>
        {toasts.map((t) => {
          const Icon = icons[t.type] || Info
          return (
            <motion.div key={t.id} initial={{ opacity: 0, x: 60, scale: 0.9 }} animate={{ opacity: 1, x: 0, scale: 1 }} exit={{ opacity: 0, x: 60, scale: 0.9 }}
              className="card px-4 py-3 flex items-center gap-3 shadow-glow">
              <Icon className={`w-5 h-5 shrink-0 ${colors[t.type]}`} />
              <p className="text-sm font-medium text-ink-800 flex-1">{t.message}</p>
              <button onClick={() => remove(t.id)} className="text-ink-400 hover:text-ink-600"><X className="w-4 h-4" /></button>
            </motion.div>
          )
        })}
      </AnimatePresence>
    </div>
  )
}
