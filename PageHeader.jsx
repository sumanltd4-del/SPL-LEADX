import { ArrowLeft } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

export function PageHeader({ title, subtitle, action, back = false, eyebrow }) {
  const navigate = useNavigate()
  return <header className="mb-6 flex items-start justify-between gap-4"><div className="flex min-w-0 items-start gap-3">{back && <button onClick={() => navigate(-1)} className="mt-0.5 grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/[0.04] text-slate-300 hover:bg-white/[0.08]" aria-label="Go back"><ArrowLeft className="h-5 w-5"/></button>}<div className="min-w-0">{eyebrow && <p className="mb-1 text-[11px] font-bold uppercase tracking-[.16em] text-gold-500">{eyebrow}</p>}<h1 className="page-title">{title}</h1>{subtitle && <p className="page-subtitle">{subtitle}</p>}</div></div>{action && <div className="shrink-0">{action}</div>}</header>
}
