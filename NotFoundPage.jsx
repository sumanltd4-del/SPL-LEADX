import { Compass } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '../components/ui/Button'
export default function NotFoundPage(){return <main className="grid min-h-screen place-items-center bg-ink-950 p-6"><div className="text-center"><Compass className="mx-auto h-12 w-12 text-gold-400"/><p className="mt-5 text-sm font-bold uppercase tracking-[.2em] text-gold-500">404</p><h1 className="mt-2 text-3xl font-extrabold">Page not found</h1><p className="mt-2 text-sm text-slate-500">The page may have moved or you may not have access.</p><Link to="/"><Button className="mt-6">Return home</Button></Link></div></main>}
