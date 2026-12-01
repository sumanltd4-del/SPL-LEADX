import { Check } from 'lucide-react'
import { classNames } from '../../utils/format'

export function ProgressSteps({ steps, current }) {
  return <div className="flex items-center" aria-label={`Step ${current + 1} of ${steps.length}`}>{steps.map((step, index) => <div key={step} className={classNames('flex items-center', index < steps.length - 1 && 'flex-1')}><span title={step} className={classNames('grid h-8 w-8 shrink-0 place-items-center rounded-full border text-xs font-extrabold transition', index < current ? 'border-emerald-400/30 bg-emerald-500/15 text-emerald-300' : index === current ? 'border-gold-500/50 bg-gold-500/15 text-gold-400' : 'border-white/10 bg-white/[0.03] text-slate-600')}>{index < current ? <Check className="h-4 w-4"/> : index + 1}</span>{index < steps.length - 1 && <span className={classNames('mx-2 h-px flex-1', index < current ? 'bg-emerald-500/40' : 'bg-white/10')} />}</div>)}</div>
}
