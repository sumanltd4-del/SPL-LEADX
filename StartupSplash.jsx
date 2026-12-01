import { motion } from 'framer-motion'
import { LogoMark } from '../Logo'

export function StartupSplash() {
  return <main className="relative grid min-h-screen place-items-center overflow-hidden bg-ink-950"><div className="absolute inset-0 gold-grid opacity-50"/><motion.div className="relative text-center" initial={{ opacity: 0, scale: .95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: .55, ease: 'easeOut' }}><span className="relative mx-auto block w-fit"><span className="absolute inset-0 -z-10 rounded-3xl bg-gold-500/25 blur-2xl animate-logo-glow"/><LogoMark className="h-20 w-20 rounded-3xl [&>svg]:h-14 [&>svg]:w-14"/></span><h1 className="mt-6 text-xl font-extrabold tracking-[.18em]">SPL <span className="text-gold-500">LEADX</span></h1><p className="mt-2 text-xs font-medium tracking-[.12em] text-slate-500">Partner Rewards Platform</p><span className="mx-auto mt-7 block h-1 w-24 overflow-hidden rounded-full bg-white/5"><motion.span className="block h-full rounded-full bg-gold-500" initial={{ x: '-100%' }} animate={{ x: '240%' }} transition={{ duration: 1.1, repeat: Infinity, ease: 'easeInOut' }}/></span></motion.div></main>
}
