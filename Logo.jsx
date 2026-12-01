import { Link } from 'react-router-dom'
import { classNames } from '../utils/format'

export function LogoMark({ className = '' }) {
  return <span className={classNames('relative inline-grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-gold-500/25 bg-gold-500/10 shadow-gold', className)} aria-hidden="true">
    <svg viewBox="0 0 40 40" className="h-7 w-7"><path d="M7 7h25l4 6-16 21L7 7Z" fill="#F4C542"/><path d="m15 14 6 12 8-12H15Z" fill="#080D18"/></svg>
  </span>
}

export function Logo({ compact = false, to = '/', className = '' }) {
  const content = <span className={classNames('inline-flex items-center gap-3', className)}><LogoMark />{!compact && <span><strong className="block text-[15px] font-extrabold tracking-[.12em] text-slate-50">SPL <span className="text-gold-500">LEADX</span></strong><small className="block text-[9px] font-semibold uppercase tracking-[.16em] text-slate-500">Partner rewards</small></span>}</span>
  return to ? <Link to={to} aria-label="SPL LEADX home">{content}</Link> : content
}
