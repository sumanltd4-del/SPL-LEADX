import { Card } from './Card'

export function StatCard({ label, value, icon: Icon, tone = 'gold', hint }) {
  const tones = { gold: 'bg-gold-500/10 text-gold-400', blue: 'bg-blue-500/10 text-blue-400', green: 'bg-emerald-500/10 text-emerald-400', red: 'bg-red-500/10 text-red-400', orange: 'bg-amber-500/10 text-amber-400', slate: 'bg-slate-500/10 text-slate-400' }
  return <Card className="p-4"><div className="flex items-start justify-between gap-3"><div><p className="text-xs font-semibold text-slate-500">{label}</p><p className="mt-2 text-2xl font-extrabold tracking-tight text-slate-50">{value}</p>{hint && <p className="mt-1 text-[11px] text-slate-500">{hint}</p>}</div>{Icon && <span className={`grid h-9 w-9 place-items-center rounded-xl ${tones[tone]}`}><Icon className="h-4 w-4" /></span>}</div></Card>
}
