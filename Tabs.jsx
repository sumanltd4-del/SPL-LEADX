import { classNames } from '../../utils/format'

export function Tabs({ items, value, onChange, className = '' }) {
  return <div className={classNames('scrollbar-none flex gap-2 overflow-x-auto pb-1', className)} role="tablist">{items.map((item) => {
    const id = typeof item === 'string' ? item : item.id
    const label = typeof item === 'string' ? item : item.label
    return <button key={id} type="button" role="tab" aria-selected={value === id} onClick={() => onChange(id)} className={classNames('shrink-0 rounded-xl border px-3.5 py-2 text-xs font-bold capitalize transition active:scale-[.98]', value === id ? 'border-gold-500/35 bg-gold-500/10 text-gold-400' : 'border-white/[0.07] bg-white/[0.025] text-slate-400 hover:text-slate-200')}>{label}</button>
  })}</div>
}
