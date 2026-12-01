import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react'
import { classNames } from '../utils/format'

const ToastContext = createContext(null)

export function ToastProvider({ children }) {
  const [items, setItems] = useState([])
  const remove = useCallback((id) => setItems((current) => current.filter((item) => item.id !== id)), [])
  const show = useCallback((message, type = 'success', timeout = 4200) => {
    const id = crypto.randomUUID()
    setItems((current) => [...current.slice(-2), { id, message, type }])
    window.setTimeout(() => remove(id), timeout)
    return id
  }, [remove])
  const value = useMemo(() => ({ show, success: (message) => show(message), error: (message) => show(message, 'error'), info: (message) => show(message, 'info') }), [show])
  return <ToastContext.Provider value={value}>
    {children}
    <div className="pointer-events-none fixed inset-x-0 top-4 z-[100] flex flex-col items-center gap-2 px-4 safe-top" aria-live="polite">
      <AnimatePresence>
        {items.map((item) => {
          const Icon = item.type === 'error' ? AlertCircle : item.type === 'info' ? Info : CheckCircle2
          return <motion.div key={item.id} initial={{ opacity: 0, y: -16, scale: .97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -8, scale: .97 }} className={classNames('pointer-events-auto flex w-full max-w-md items-start gap-3 rounded-2xl border px-4 py-3 shadow-2xl backdrop-blur-xl', item.type === 'error' ? 'border-red-400/25 bg-red-950/90' : item.type === 'info' ? 'border-blue-400/25 bg-blue-950/90' : 'border-emerald-400/25 bg-emerald-950/90')}>
            <Icon className="mt-0.5 h-5 w-5 shrink-0" />
            <p className="flex-1 text-sm font-medium leading-5">{item.message}</p>
            <button onClick={() => remove(item.id)} className="rounded-lg p-0.5 text-white/60 hover:text-white" aria-label="Dismiss"><X className="h-4 w-4" /></button>
          </motion.div>
        })}
      </AnimatePresence>
    </div>
  </ToastContext.Provider>
}

export const useToast = () => {
  const context = useContext(ToastContext)
  if (!context) throw new Error('useToast must be used within ToastProvider')
  return context
}
