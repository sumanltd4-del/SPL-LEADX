import { BriefcaseBusiness, Home, UserRound, UsersRound, WalletCards } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { classNames } from '../../utils/format'

const items = [
  { to: '/app', label: 'Home', icon: Home, end: true },
  { to: '/app/offers', label: 'Offers', icon: BriefcaseBusiness },
  { to: '/app/leads', label: 'My leads', icon: UsersRound },
  { to: '/app/wallet', label: 'Wallet', icon: WalletCards },
  { to: '/app/profile', label: 'Profile', icon: UserRound }
]

export function BottomNav() {
  return <nav className="safe-bottom fixed inset-x-0 bottom-0 z-40 border-t border-white/[0.07] bg-ink-950/95 px-2 pt-2 backdrop-blur-xl lg:hidden" aria-label="Main navigation"><div className="mx-auto grid max-w-lg grid-cols-5">{items.map(({ to, label, icon: Icon, end }) => <NavLink key={to} to={to} end={end} className={({ isActive }) => classNames('flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl px-1 text-[10px] font-semibold transition active:scale-95', isActive ? 'bg-gold-500/[0.07] text-gold-400' : 'text-slate-500')}><Icon className="h-[19px] w-[19px]" strokeWidth={2.2}/><span>{label}</span></NavLink>)}</div></nav>
}
