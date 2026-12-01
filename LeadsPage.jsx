import { CalendarDays, CheckCircle2, Clock3, Search, UsersRound, XCircle } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Avatar } from '../../components/ui/Avatar'
import { Card } from '../../components/ui/Card'
import { PageHeader } from '../../components/ui/PageHeader'
import { EmptyState, ErrorState, PageSkeleton } from '../../components/ui/StateViews'
import { StatCard } from '../../components/ui/StatCard'
import { StatusBadge } from '../../components/ui/StatusBadge'
import { Tabs } from '../../components/ui/Tabs'
import { useAuth } from '../../contexts/AuthContext'
import { useAsync } from '../../hooks/useAsync'
import { getMyLeads } from '../../services/api'
import { formatDate, formatMoney, maskEmail } from '../../utils/format'

export default function LeadsPage() {
  const { user } = useAuth(); const [status, setStatus] = useState('all'); const [search,setSearch]=useState('')
  const { data = [], loading, error, refresh } = useAsync(() => getMyLeads(user.id), [user.id])
  const stats = useMemo(()=>({ total:data?.length||0, pending:data?.filter(x=>['submitted','pending','under_review'].includes(x.status)).length||0, approved:data?.filter(x=>['approved','completed'].includes(x.status)).length||0, rejected:data?.filter(x=>x.status==='rejected').length||0 }),[data])
  const filtered = useMemo(()=>data?.filter((lead)=>(status==='all'||lead.status===status)&&(!search||`${lead.campaigns?.title} ${lead.customer_name} ${lead.id}`.toLowerCase().includes(search.toLowerCase())))||[],[data,status,search])
  if (loading&&!data) return <div className="page-wrap"><PageSkeleton/></div>
  return <div className="page-wrap"><PageHeader title="My leads" subtitle="Track submissions, review status history, and see when a reward is credited."/><div className="grid grid-cols-2 gap-3 lg:grid-cols-4"><StatCard label="Total" value={stats.total} icon={UsersRound} tone="blue"/><StatCard label="Pending" value={stats.pending} icon={Clock3} tone="orange"/><StatCard label="Approved" value={stats.approved} icon={CheckCircle2} tone="green"/><StatCard label="Rejected" value={stats.rejected} icon={XCircle} tone="red"/></div><div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><Tabs value={status} onChange={setStatus} items={['all','submitted','pending',{id:'under_review',label:'Under review'},'approved','rejected','completed']}/><label className="relative w-full sm:w-64"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"/><input className="field-input py-2.5 pl-9" placeholder="Search leads" value={search} onChange={(event)=>setSearch(event.target.value)}/></label></div>{error ? <div className="mt-5"><ErrorState error={error} onRetry={()=>refresh().catch(()=>{})}/></div> : loading ? <div className="mt-5"><PageSkeleton cards={2}/></div> : filtered.length ? <div className="mt-5 space-y-3">{filtered.map((lead)=><Link key={lead.id} to={`/app/leads/${lead.id}`}><Card interactive className="mb-3 p-4 sm:p-5"><div className="flex items-start gap-3"><Avatar name={lead.campaigns?.title} src={lead.campaigns?.logo_url}/><div className="min-w-0 flex-1"><div className="flex flex-wrap items-start justify-between gap-2"><div><p className="text-xs text-slate-500">{lead.campaigns?.brand}</p><h2 className="mt-0.5 font-bold text-slate-100">{lead.campaigns?.title}</h2></div><StatusBadge status={lead.status}/></div><div className="mt-4 grid gap-3 text-xs text-slate-500 sm:grid-cols-3"><p><span className="block text-[10px] uppercase tracking-wider text-slate-600">Customer</span><span className="mt-1 block font-semibold text-slate-300">{lead.customer_name} · {maskEmail(lead.customer_email)}</span></p><p><span className="block text-[10px] uppercase tracking-wider text-slate-600">Submitted</span><span className="mt-1 flex items-center gap-1 font-semibold text-slate-300"><CalendarDays className="h-3.5 w-3.5"/>{formatDate(lead.submitted_at)}</span></p><p className="sm:text-right"><span className="block text-[10px] uppercase tracking-wider text-slate-600">Reward</span><span className="mt-1 block font-bold text-gold-400">{lead.status==='rejected'?'Not eligible':formatMoney(lead.reward_amount)}</span></p></div></div></div></Card></Link>)}</div> : <div className="mt-5"><EmptyState title="No leads found" description={status==='all'?'Your submitted leads will appear here.':'No leads match this status or search.'}/></div>}</div>
}
