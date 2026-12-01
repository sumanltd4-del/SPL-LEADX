import { Bell, BriefcaseBusiness, Home, MessageCircleQuestion, UserRound, UsersRound, WalletCards } from 'lucide-react'
import { NavLink, Outlet } from 'react-router-dom'
import { Logo } from '../components/Logo'
import { Avatar } from '../components/ui/Avatar'
import { BottomNav } from '../components/layout/BottomNav'
import { useAuth } from '../contexts/AuthContext'
import { useNotifications } from '../hooks/useNotifications'
import { useOnlineStatus } from '../hooks/useOnlineStatus'
import { OfflineNotice } from '../components/ui/StateViews'
import { classNames } from '../utils/format'

const nav = [
  ['/app', 'Home', Home, true], ['/app/offers', 'Campaigns', BriefcaseBusiness], ['/app/leads', 'My leads', UsersRound], ['/app/wallet', 'Wallet', WalletCards], ['/app/support', 'Support', MessageCircleQuestion], ['/app/profile', 'Profile', UserRound]
]

export default function UserLayout() {
  const { profile } = useAuth()
  const { unread } = useNotifications()
  const online = useOnlineStatus()
  return <div className="min-h-screen radial-ambient">
    <header className="sticky top-0 z-30 border-b border-white/[0.06] bg-ink-950/85 backdrop-blur-xl safe-top"><div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8"><Logo to="/app"/><nav className="hidden items-center gap-1 lg:flex" aria-label="Desktop navigation">{nav.map(([to, label, Icon, end]) => <NavLink key={to} to={to} end={end} className={({ isActive }) => classNames('flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold transition', isActive ? 'bg-gold-500/10 text-gold-400' : 'text-slate-400 hover:bg-white/5 hover:text-slate-100')}><Icon className="h-4 w-4"/>{label}</NavLink>)}</nav><div className="flex items-center gap-2"><NavLink to="/app/notifications" className="relative grid h-10 w-10 place-items-center rounded-xl border border-white/[0.07] bg-white/[0.035] text-slate-400 hover:text-slate-100" aria-label={`${unread} unread notifications`}><Bell className="h-5 w-5"/>{unread > 0 && <span className="absolute right-1.5 top-1.5 min-w-4 rounded-full bg-gold-500 px-1 text-center text-[9px] font-extrabold leading-4 text-ink-950">{unread > 9 ? '9+' : unread}</span>}</NavLink><NavLink to="/app/profile"><Avatar name={profile?.full_name}/></NavLink></div></div></header>
    <main><Outlet/></main><BottomNav/>{!online && <OfflineNotice/>}
  </div>
}
