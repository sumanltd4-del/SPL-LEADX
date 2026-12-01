import { ArrowLeft, CheckCircle2, Mail } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '../../components/ui/Button'
import { FormField } from '../../components/ui/FormField'
import { useAuth } from '../../contexts/AuthContext'
import { emailSchema } from '../../utils/validation'

export default function ForgotPasswordPage() {
  const { requestPasswordReset, setupRequired } = useAuth()
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)
  const submit = async (event) => { event.preventDefault(); const result = emailSchema.safeParse(email); if (!result.success) return setError(result.error.issues[0].message); setError(''); setLoading(true); try { await requestPasswordReset(result.data); setSent(true) } catch (requestError) { setError(requestError.message || 'Could not send the recovery email. Try again later.') } finally { setLoading(false) } }
  if (sent) return <div className="surface p-7 text-center"><CheckCircle2 className="mx-auto h-12 w-12 text-emerald-400"/><h1 className="mt-5 text-2xl font-extrabold">Check your inbox</h1><p className="mt-3 text-sm leading-6 text-slate-400">If the address can receive a recovery message, it will arrive shortly. Follow its secure link to choose a new password.</p><Button variant="dark" className="mt-6 w-full" onClick={() => setSent(false)}>Resend or change email</Button><Link to="/login" className="mt-5 inline-block text-sm font-bold text-gold-400">Return to sign in</Link></div>
  return <div><Link to="/login" className="mb-7 inline-flex items-center gap-2 text-sm font-semibold text-slate-400 hover:text-white"><ArrowLeft className="h-4 w-4"/> Back to sign in</Link><h1 className="text-3xl font-extrabold">Reset your password</h1><p className="mt-2 text-sm leading-6 text-slate-400">Enter your account email. For privacy, the confirmation does not disclose whether an account exists.</p><form className="mt-7 space-y-5" onSubmit={submit}><FormField label="Email address" icon={Mail} type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} error={error}/><Button type="submit" size="lg" loading={loading} disabled={setupRequired} className="w-full">Send recovery link</Button></form></div>
}
