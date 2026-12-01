import { LoaderCircle } from 'lucide-react'
import { classNames } from '../../utils/format'

const styles = {
  primary: 'bg-gold-500 text-ink-950 shadow-[0_10px_28px_rgba(244,197,66,.16)] hover:bg-gold-400',
  outline: 'border border-gold-500/35 bg-gold-500/[0.04] text-gold-400 hover:border-gold-500/60 hover:bg-gold-500/10',
  dark: 'border border-white/10 bg-white/[0.045] text-slate-100 hover:bg-white/[0.08]',
  danger: 'border border-red-400/20 bg-red-500/10 text-red-300 hover:bg-red-500/20',
  success: 'border border-emerald-400/20 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25',
  ghost: 'text-slate-300 hover:bg-white/[0.06] hover:text-white'
}

export function Button({ variant = 'primary', size = 'md', loading = false, disabled = false, className = '', type = 'button', children, ...props }) {
  return <button type={type} disabled={disabled || loading} className={classNames('inline-flex select-none items-center justify-center gap-2 rounded-xl font-bold transition duration-200 active:scale-[.975] disabled:cursor-not-allowed disabled:opacity-45', styles[variant], size === 'sm' ? 'min-h-9 px-3 py-2 text-xs' : size === 'lg' ? 'min-h-13 px-6 py-3.5 text-[15px]' : 'min-h-11 px-4 py-2.5 text-sm', className)} {...props}>
    {loading && <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />}
    <span>{children}</span>
  </button>
}
