import { CheckCircle2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '../../components/ui/Button'

export default function VerifiedPage() {
  return <div className="surface p-7 text-center"><CheckCircle2 className="mx-auto h-12 w-12 text-emerald-400"/><h1 className="mt-5 text-2xl font-extrabold">Email verified</h1><p className="mt-2 text-sm leading-6 text-slate-400">Your email verification is complete. Sign in to continue.</p><Link to="/login"><Button className="mt-6 w-full">Continue to sign in</Button></Link></div>
}
