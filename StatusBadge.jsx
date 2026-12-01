import { classNames, titleCase } from '../../utils/format'

const tones = {
  active: 'border-emerald-400/20 bg-emerald-500/10 text-emerald-300', live: 'border-emerald-400/20 bg-emerald-500/10 text-emerald-300', approved: 'border-emerald-400/20 bg-emerald-500/10 text-emerald-300', paid: 'border-emerald-400/20 bg-emerald-500/10 text-emerald-300', completed: 'border-emerald-400/20 bg-emerald-500/10 text-emerald-300', credited: 'border-emerald-400/20 bg-emerald-500/10 text-emerald-300',
  submitted: 'border-blue-400/20 bg-blue-500/10 text-blue-300', under_review: 'border-blue-400/20 bg-blue-500/10 text-blue-300', processing: 'border-blue-400/20 bg-blue-500/10 text-blue-300', eligible: 'border-blue-400/20 bg-blue-500/10 text-blue-300',
  pending: 'border-amber-400/20 bg-amber-500/10 text-amber-300', pending_review: 'border-amber-400/20 bg-amber-500/10 text-amber-300', activity_pending: 'border-amber-400/20 bg-amber-500/10 text-amber-300', registered: 'border-amber-400/20 bg-amber-500/10 text-amber-300', paused: 'border-amber-400/20 bg-amber-500/10 text-amber-300',
  rejected: 'border-red-400/20 bg-red-500/10 text-red-300', restricted: 'border-red-400/20 bg-red-500/10 text-red-300',
  draft: 'border-slate-400/20 bg-slate-500/10 text-slate-300', archived: 'border-slate-400/20 bg-slate-500/10 text-slate-400', closed: 'border-slate-400/20 bg-slate-500/10 text-slate-400', open: 'border-blue-400/20 bg-blue-500/10 text-blue-300'
}

export function StatusBadge({ status, label, dot = true, className = '' }) {
  return <span className={classNames('inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold', tones[status] || 'border-white/10 bg-white/5 text-slate-300', className)}>{dot && <span className="h-1.5 w-1.5 rounded-full bg-current" />}{label || titleCase(status || 'unknown')}</span>
}
