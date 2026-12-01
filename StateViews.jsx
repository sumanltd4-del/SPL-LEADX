import { AlertTriangle, Inbox, RefreshCw, Settings2, WifiOff } from 'lucide-react'
import { Button } from './Button'

export function Skeleton({ className = '' }) { return <div className={`skeleton rounded-xl ${className}`} /> }

export function PageSkeleton({ cards = 4 }) {
  return <div className="space-y-5" aria-label="Loading" role="status"><div><Skeleton className="h-8 w-48" /><Skeleton className="mt-2 h-4 w-64 max-w-full" /></div><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{Array.from({ length: cards }).map((_, index) => <Skeleton className="h-28" key={index} />)}</div><Skeleton className="h-64" /></div>
}

export function EmptyState({ title = 'Nothing here yet', description = 'New information will appear here when available.', icon: Icon = Inbox, action }) {
  return <div className="flex min-h-56 flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 bg-white/[0.02] px-6 py-10 text-center"><span className="mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-white/5 text-slate-500"><Icon className="h-6 w-6" /></span><h3 className="font-bold text-slate-200">{title}</h3><p className="mt-2 max-w-md text-sm leading-6 text-slate-500">{description}</p>{action && <div className="mt-5">{action}</div>}</div>
}

export function ErrorState({ error, onRetry, title = 'We couldn’t load this' }) {
  return <div className="flex min-h-56 flex-col items-center justify-center rounded-2xl border border-red-400/15 bg-red-500/[0.04] px-6 py-10 text-center"><AlertTriangle className="mb-4 h-8 w-8 text-red-400" /><h3 className="font-bold text-slate-100">{title}</h3><p className="mt-2 max-w-lg text-sm leading-6 text-slate-400">{error?.message || 'Check your connection and try again.'}</p>{onRetry && <Button variant="dark" className="mt-5" onClick={onRetry}><RefreshCw className="h-4 w-4" /> Retry</Button>}</div>
}

export function SetupRequired({ compact = false }) {
  return <div className={`rounded-2xl border border-amber-400/20 bg-amber-400/[0.05] ${compact ? 'p-4' : 'p-6'}`}><div className="flex items-start gap-3"><Settings2 className="mt-0.5 h-5 w-5 shrink-0 text-amber-300"/><div><h3 className="font-bold text-amber-100">Backend setup required</h3><p className="mt-1 text-sm leading-6 text-amber-100/65">Add your Supabase project URL and anonymous key to <code className="rounded bg-black/20 px-1.5 py-0.5 text-xs">.env.local</code>, then apply the included migrations. No demo financial data is generated.</p></div></div></div>
}

export function OfflineNotice() { return <div className="fixed inset-x-3 bottom-24 z-50 mx-auto flex max-w-sm items-center gap-3 rounded-xl border border-amber-400/25 bg-amber-950/95 p-3 text-sm font-medium text-amber-100 shadow-2xl lg:bottom-4"><WifiOff className="h-4 w-4"/> You’re offline. Account actions are paused.</div> }
