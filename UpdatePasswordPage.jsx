import { CheckCircle2, LockKeyhole } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '../../components/ui/Button'
import { FormField } from '../../components/ui/FormField'
import { useAuth } from '../../contexts/AuthContext'
import { passwordSchema } from '../../utils/validation'

export default function UpdatePasswordPage() {
  const { updatePassword } = useAuth()
  const [form, setForm] = useState({ password: '', confirm: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)
  const submit = async (event) => { event.preventDefault(); const result = passwordSchema.safeParse(form.password); if (!result.success) return setError(result.error.issues[0].message); if (form.password !== form.confirm) return setError('Passwords do not match'); setLoading(true); setError(''); try { await updatePassword(result.data); setDone(true) } catch (requestError) { setError(requestError.message || 'Unable to update the password. The recovery link may have expired.') } finally { setLoading(false) } }
  if (done) return <div className="surface p-7 text-center"><CheckCircle2 className="mx-auto h-12 w-12 text-emerald-400"/><h1 className="mt-5 text-2xl font-extrabold">Password updated</h1><p className="mt-2 text-sm text-slate-400">Your new password is active.</p><Link to="/app"><Button className="mt-6 w-full">Continue to SPL LEADX</Button></Link></div>
  return <div><h1 className="text-3xl font-extrabold">Choose a new password</h1><p className="mt-2 text-sm leading-6 text-slate-400">Use a strong password you do not use on another service.</p><form className="mt-7 space-y-5" onSubmit={submit}><FormField label="New password" icon={LockKeyhole} type="password" autoComplete="new-password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })}/><FormField label="Confirm password" icon={LockKeyhole} type="password" autoComplete="new-password" value={form.confirm} onChange={(event) => setForm({ ...form, confirm: event.target.value })} error={error}/><Button type="submit" size="lg" loading={loading} className="w-full">Update password</Button></form></div>
}
