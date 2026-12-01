import { MailCheck } from 'lucide-react'
import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Button } from '../../components/ui/Button'
import { useAuth } from '../../contexts/AuthContext'

export default function VerifyEmailPage() {
  const { resendVerification } = useAuth()
  const location = useLocation()
  const email = location.state?.email || ''
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const resend = async () => { if (!email) return; setLoading(true); setMessage(''); setError(''); try { await resendVerification(email); setMessage('Verification email resent. Please wait before requesting another.') } catch (requestError) { setError(requestError.message || 'Unable to resend right now.') } finally { setLoading(false) } }
  return <div className="surface p-7 text-center"><span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-gold-500/10 text-gold-400"><MailCheck className="h-8 w-8"/></span><h1 className="mt-5 text-2xl font-extrabold">Verify your email</h1><p className="mt-3 text-sm leading-6 text-slate-400">We sent verification instructions{email && <> to <strong className="text-slate-200">{email}</strong></>}. Open the link to activate your account.</p>{message && <p className="mt-4 rounded-xl bg-emerald-500/10 p-3 text-sm text-emerald-300">{message}</p>}{error && <p className="mt-4 rounded-xl bg-red-500/10 p-3 text-sm text-red-300">{error}</p>}<Button variant="outline" className="mt-6 w-full" loading={loading} disabled={!email} onClick={resend}>Resend verification</Button><p className="mt-4 text-xs leading-5 text-slate-500">Resends are rate-limited to prevent abuse.</p><Link to="/login" className="mt-5 inline-block text-sm font-bold text-gold-400">Return to sign in</Link></div>
}
