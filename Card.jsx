import { classNames } from '../../utils/format'

export function Card({ children, className = '', interactive = false, ...props }) {
  return <div className={classNames('surface', interactive && 'transition duration-200 hover:-translate-y-0.5 hover:border-white/15 active:scale-[.99]', className)} {...props}>{children}</div>
}

export function CardHeader({ title, subtitle, action, className = '' }) {
  return <div className={classNames('flex items-start justify-between gap-4', className)}><div><h2 className="section-title">{title}</h2>{subtitle && <p className="mt-1 text-sm text-slate-400">{subtitle}</p>}</div>{action}</div>
}
