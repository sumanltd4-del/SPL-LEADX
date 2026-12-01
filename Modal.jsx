import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { useEffect } from 'react'
import { Button } from './Button'

export function Modal({ open, onClose, title, description, children, size = 'md' }) {
  useEffect(() => {
    if (!open) return undefined
    const closeOnEscape = (event) => { if (event.key === 'Escape') onClose() }
    document.addEventListener('keydown', closeOnEscape)
    document.body.style.overflow = 'hidden'
    return () => { document.removeEventListener('keydown', closeOnEscape); document.body.style.overflow = '' }
  }, [open, onClose])
  return <AnimatePresence>{open && <div className="fixed inset-0 z-[80] flex items-end justify-center p-0 sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-labelledby="modal-title">
    <motion.button aria-label="Close dialog" className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
    <motion.div initial={{ opacity: 0, y: 30, scale: .98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 20, scale: .98 }} className={`relative max-h-[92vh] w-full overflow-y-auto rounded-t-3xl border border-white/10 bg-ink-900 p-5 shadow-2xl sm:rounded-3xl sm:p-6 ${size === 'lg' ? 'max-w-3xl' : size === 'sm' ? 'max-w-sm' : 'max-w-lg'}`}>
      <div className="mb-5 flex items-start justify-between gap-4"><div><h2 id="modal-title" className="text-xl font-extrabold text-slate-50">{title}</h2>{description && <p className="mt-1 text-sm leading-6 text-slate-400">{description}</p>}</div><button onClick={onClose} className="rounded-xl p-2 text-slate-500 hover:bg-white/5 hover:text-white"><X className="h-5 w-5" /></button></div>{children}
    </motion.div>
  </div>}</AnimatePresence>
}

export function ConfirmModal({ open, onClose, onConfirm, title, description, confirmLabel = 'Confirm', variant = 'primary', loading = false, requireText, value = '', onValueChange }) {
  const disabled = requireText && value !== requireText
  return <Modal open={open} onClose={onClose} title={title} description={description} size="sm">{requireText && <div className="mb-5"><label className="field-label">Type <strong className="text-slate-100">{requireText}</strong> to confirm</label><input className="field-input" value={value} onChange={(event) => onValueChange(event.target.value)} /></div>}<div className="flex justify-end gap-3"><Button variant="dark" onClick={onClose}>Cancel</Button><Button variant={variant} loading={loading} disabled={disabled} onClick={onConfirm}>{confirmLabel}</Button></div></Modal>
}
