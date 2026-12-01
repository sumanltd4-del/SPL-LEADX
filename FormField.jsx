import { Eye, EyeOff } from 'lucide-react'
import { useId, useState } from 'react'
import { classNames } from '../../utils/format'

export function FormField({ label, error, hint, icon: Icon, type = 'text', className = '', inputClassName = '', ...props }) {
  const id = useId()
  const [visible, setVisible] = useState(false)
  const password = type === 'password'
  return <div className={className}>
    {label && <label className="field-label" htmlFor={id}>{label}{props.required && <span className="ml-1 text-gold-500" aria-hidden="true">*</span>}</label>}
    <div className="relative">
      {Icon && <Icon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />}
      <input id={id} type={password && visible ? 'text' : type} aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined} className={classNames('field-input', Icon && 'pl-10', password && 'pr-11', error && 'border-red-400/60 focus:border-red-400 focus:ring-red-500/10', inputClassName)} {...props} />
      {password && <button type="button" onClick={() => setVisible((value) => !value)} className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-2 text-slate-500 transition hover:bg-white/5 hover:text-slate-200" aria-label={visible ? 'Hide password' : 'Show password'}>{visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button>}
    </div>
    {error ? <p id={`${id}-error`} className="field-error" role="alert">{error}</p> : hint && <p id={`${id}-hint`} className="mt-1.5 text-xs leading-5 text-slate-500">{hint}</p>}
  </div>
}

export function TextAreaField({ label, error, hint, className = '', ...props }) {
  const id = useId()
  return <div className={className}><label className="field-label" htmlFor={id}>{label}</label><textarea id={id} className={classNames('field-input min-h-28 resize-y', error && 'border-red-400/60')} aria-invalid={Boolean(error)} {...props} />{error ? <p className="field-error">{error}</p> : hint && <p className="mt-1.5 text-xs text-slate-500">{hint}</p>}</div>
}

export function SelectField({ label, error, children, className = '', ...props }) {
  const id = useId()
  return <div className={className}>{label && <label className="field-label" htmlFor={id}>{label}</label>}<select id={id} className={classNames('field-input appearance-none', error && 'border-red-400/60')} {...props}>{children}</select>{error && <p className="field-error">{error}</p>}</div>
}

export function CheckboxField({ label, error, ...props }) {
  const id = useId()
  return <div><label htmlFor={id} className="flex cursor-pointer items-start gap-3 text-sm leading-5 text-slate-400"><input id={id} type="checkbox" className="mt-0.5 h-4 w-4 rounded border-white/20 bg-ink-850 text-gold-500 accent-gold-500" {...props} /><span>{label}</span></label>{error && <p className="field-error">{error}</p>}</div>
}
