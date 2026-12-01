import { LockKeyhole, Mail, Smartphone, Ticket, UserRound } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Button } from '../../components/ui/Button'
import { CheckboxField, FormField } from '../../components/ui/FormField'
import { SetupRequired } from '../../components/ui/StateViews'
import { useAuth } from '../../contexts/AuthContext'
import { registrationSchema, validationErrors } from '../../utils/validation'

export default function RegisterPage() {
  const { signUp, setupRequired } = useAuth()
  const [search] = useSearchParams()
  const [form, setForm] = useState({ fullName: '', email: '', mobile: '', password: '', confirmPassword: '', referralCode: search.get('ref') || '', terms: false })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  useEffect(() => { const code = search.get('ref'); if (code) localStorage.setItem('spl-referral-code', code.toUpperCase()) }, [search])
  useEffect(() => { if (!form.referralCode) { const saved = localStorage.getItem('spl-referral-code'); if (saved) setForm((current) => ({ ...current, referralCode: saved })) } }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const set = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.type === 'checkbox' ? event.target.checked : event.target.value }))
  const submit = async (event) => {
    event.preventDefault(); const result = registrationSchema.safeParse(form)
    if (!result.success) return setErrors(validationErrors(result))
    setErrors({}); setLoading(true)
    try {
      const { session } = await signUp(result.data)
      localStorage.removeItem('spl-referral-code')
      if (session) navigate('/app', { replace: true })
      else navigate('/verify-email', { state: { email: result.data.email }, replace: true })
    } catch (error) { setErrors({ form: error.message }) }
    finally { setLoading(false) }
  }
  return <div><div className="mb-7"><p className="text-xs font-bold uppercase tracking-[.18em] text-gold-500">Join SPL LEADX</p><h1 className="mt-2 text-3xl font-extrabold tracking-tight">Create your account</h1><p className="mt-2 text-sm leading-6 text-slate-400">Use accurate information. Rewards are reviewed before they are credited.</p></div>{setupRequired && <div className="mb-5"><SetupRequired compact/></div>}<form className="space-y-4" onSubmit={submit} noValidate><FormField label="Full name" icon={UserRound} autoComplete="name" value={form.fullName} onChange={set('fullName')} error={errors.fullName}/><FormField label="Email address" icon={Mail} type="email" autoComplete="email" value={form.email} onChange={set('email')} error={errors.email}/><FormField label="Mobile number" icon={Smartphone} type="tel" autoComplete="tel" placeholder="+91 98765 43210" value={form.mobile} onChange={set('mobile')} error={errors.mobile}/><FormField label="Password" icon={LockKeyhole} type="password" autoComplete="new-password" hint="At least 8 characters, with uppercase, lowercase, and a number." value={form.password} onChange={set('password')} error={errors.password}/><FormField label="Confirm password" icon={LockKeyhole} type="password" autoComplete="new-password" value={form.confirmPassword} onChange={set('confirmPassword')} error={errors.confirmPassword}/><FormField label="Referral code (optional)" icon={Ticket} value={form.referralCode} onChange={set('referralCode')} inputClassName="uppercase" maxLength={20} hint="A referral is rewarded only after qualifying activity and admin review."/><CheckboxField checked={form.terms} onChange={set('terms')} error={errors.terms} label={<span>I agree to the <Link to="/legal/terms" className="font-semibold text-gold-400">Terms</Link> and <Link to="/legal/privacy" className="font-semibold text-gold-400">Privacy Policy</Link>.</span>}/>{errors.form && <div role="alert" className="rounded-xl border border-red-400/20 bg-red-500/[0.07] p-3 text-sm text-red-300">{errors.form}</div>}<Button type="submit" size="lg" loading={loading} disabled={setupRequired} className="w-full">Create account</Button></form><p className="mt-7 text-center text-sm text-slate-500">Already have an account? <Link to="/login" className="font-bold text-gold-400">Sign in</Link></p></div>
}
