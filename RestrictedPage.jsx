import { ShieldAlert } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Button } from '../../components/ui/Button'
import { useAuth } from '../../contexts/AuthContext'

export default function RestrictedPage() {
  const { signOut } = useAuth(); const navigate = useNavigate()
  const logout = async () => { await signOut(); navigate('/login') }
  return <main className="grid min-h-screen place-items-center bg-ink-950 p-6"><div className="surface max-w-md p-8 text-center"><ShieldAlert className="mx-auto h-12 w-12 text-amber-400"/><h1 className="mt-5 text-2xl font-extrabold">Account access restricted</h1><p className="mt-3 text-sm leading-6 text-slate-400">Your account is currently restricted. Financial and campaign actions are unavailable. Contact support for a review; support will never ask for your password.</p><a href={`mailto:${import.meta.env.VITE_SUPPORT_EMAIL || 'support@example.com'}`}><Button variant="outline" className="mt-6 w-full">Contact support</Button></a><Button variant="ghost" className="mt-2 w-full" onClick={logout}>Sign out</Button></div></main>
}
