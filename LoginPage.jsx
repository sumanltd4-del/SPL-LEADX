import { LockKeyhole, Mail } from 'lucide-react'
import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Button } from '../../components/ui/Button'
import { FormField } from '../../components/ui/FormField'
import { SetupRequired } from '../../components/ui/StateViews'
import { useAuth } from '../../contexts/AuthContext'
import { loginSchema, validationErrors } from '../../utils/validation'

export default function LoginPage() {
  const { signIn, setupRequired } = useAuth()
  const [form, setForm] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()
  const submit = async (event) => {
    event.preventDefault()
    const result = loginSchema.safeParse(form)
    if (!result.success) return setErrors(validationErrors(result))
    setErrors({}); setLoading(true)
    try { await signIn(result.data); navigate(location.state?.from || '/app', { replace: true }) }
    catch (error) { setErrors({ form: error.message }) }
    finally { setLoading(false) }
  }
  return <div><div className="mb-8"><p className="text-xs font-bold uppercase tracking-[.18em] text-gold-500">Welcome back</p><h1 className="mt-2 text-3xl font-extrabold tracking-tight">Sign in to your account</h1><p className="mt-2 text-sm leading-6 text-slate-400">Track campaigns, leads, and verified rewards in one secure place.</p></div>{setupRequired && <div className="mb-5"><SetupRequired compact/></div>}<form className="space-y-5" onSubmit={submit} noValidate><FormField label="Email address" icon={Mail} type="email" autoComplete="email" placeholder="you@example.com" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} error={errors.email}/><div><FormField label="Password" icon={LockKeyhole} type="password" autoComplete="current-password" placeholder="Enter your password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} error={errors.password}/><div className="mt-2 text-right"><Link to="/forgot-password" className="text-xs font-semibold text-gold-400 hover:text-gold-300">Forgot password?</Link></div></div>{errors.form && <div role="alert" className="rounded-xl border border-red-400/20 bg-red-500/[0.07] px-4 py-3 text-sm text-red-300">{errors.form}</div>}<Button type="submit" size="lg" loading={loading} disabled={setupRequired} className="w-full">Sign in</Button></form><p className="mt-7 text-center text-sm text-slate-500">New to SPL LEADX? <Link to="/register" className="font-bold text-gold-400 hover:text-gold-300">Create account</Link></p><div className="mt-8 flex justify-center gap-4 text-[11px] text-slate-600"><Link to="/legal/terms">Terms</Link><Link to="/legal/privacy">Privacy</Link></div></div>
}
