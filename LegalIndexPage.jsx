import { ChevronRight, FileCheck2, FileLock2, Scale, ShieldCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Card } from '../../components/ui/Card'
import { PageHeader } from '../../components/ui/PageHeader'
const docs=[['terms','Terms & conditions',Scale],['privacy','Privacy policy',FileLock2],['rewards','Rewards & review policy',FileCheck2],['security','Security policy',ShieldCheck]]
export default function LegalIndexPage(){return <div className="page-wrap max-w-3xl"><PageHeader back title="Legal & policies" subtitle="Read the current published policies before using campaigns or requesting withdrawals."/><Card className="divide-y divide-white/[0.07] overflow-hidden">{docs.map(([slug,label,Icon])=><Link key={slug} to={`/legal/${slug}`} className="flex items-center gap-3 p-4 hover:bg-white/[0.025]"><span className="grid h-10 w-10 place-items-center rounded-xl bg-white/[0.04] text-gold-400"><Icon className="h-5 w-5"/></span><span className="flex-1 text-sm font-bold">{label}</span><ChevronRight className="h-4 w-4 text-slate-600"/></Link>)}</Card></div>}
