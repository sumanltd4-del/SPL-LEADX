import { initials, classNames } from '../../utils/format'

export function Avatar({ name, src, size = 'md', className = '' }) {
  const sizing = size === 'sm' ? 'h-8 w-8 text-[10px]' : size === 'lg' ? 'h-16 w-16 text-lg' : 'h-10 w-10 text-xs'
  return src ? <img src={src} alt="" className={classNames('rounded-full border border-white/10 object-cover', sizing, className)} /> : <span className={classNames('inline-grid shrink-0 place-items-center rounded-full border border-gold-500/20 bg-gold-500/10 font-extrabold text-gold-400', sizing, className)}>{initials(name)}</span>
}
