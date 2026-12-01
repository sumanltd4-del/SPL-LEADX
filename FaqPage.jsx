import { ChevronDown, CircleHelp } from 'lucide-react'
import { useState } from 'react'
import { Card } from '../../components/ui/Card'
import { PageHeader } from '../../components/ui/PageHeader'
import { EmptyState, ErrorState, PageSkeleton } from '../../components/ui/StateViews'
import { useAsync } from '../../hooks/useAsync'
import { getFaqs } from '../../services/api'
import { useParams } from 'react-router-dom'

export default function FaqPage(){const {category}=useParams();const {data=[],loading,error,refresh}=useAsync(()=>getFaqs(category),[category]);const [open,setOpen]=useState(null);if(loading)return <div className="page-wrap"><PageSkeleton/></div>;return <div className="page-wrap max-w-3xl"><PageHeader back title={`${category?.replaceAll('_',' ')||'Help'} FAQs`} subtitle="Answers are managed by platform administrators and should match current operations."/>{error?<ErrorState error={error} onRetry={()=>refresh().catch(()=>{})}/>:data.length?<Card className="divide-y divide-white/[0.07] overflow-hidden">{data.map(item=><div key={item.id}><button className="flex w-full items-center gap-3 p-4 text-left sm:p-5" onClick={()=>setOpen(open===item.id?null:item.id)} aria-expanded={open===item.id}><CircleHelp className="h-5 w-5 shrink-0 text-gold-400"/><span className="flex-1 text-sm font-bold text-slate-200">{item.question}</span><ChevronDown className={`h-4 w-4 text-slate-500 transition ${open===item.id?'rotate-180':''}`}/></button>{open===item.id&&<p className="px-12 pb-5 text-sm leading-7 text-slate-400">{item.answer}</p>}</div>)}</Card>:<EmptyState title="No FAQs published" description="No answers are configured for this category yet. Use support chat for help."/>}</div>}
