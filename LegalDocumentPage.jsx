import { ArrowLeft, FileText } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { Logo } from '../components/Logo'
import { EmptyState, ErrorState, PageSkeleton, SetupRequired } from '../components/ui/StateViews'
import { useAsync } from '../hooks/useAsync'
import { isSupabaseConfigured } from '../lib/supabase'
import { getLegalDocument } from '../services/api'
import { formatDate } from '../utils/format'

export default function LegalDocumentPage(){const {slug}=useParams();const {data,loading,error,refresh}=useAsync(()=>isSupabaseConfigured?getLegalDocument(slug):Promise.resolve(null),[slug]);return <main className="min-h-screen radial-ambient"><header className="border-b border-white/[0.07] bg-ink-950/80 px-4 py-3"><div className="mx-auto max-w-4xl"><Logo to="/"/></div></header><div className="mx-auto max-w-4xl px-4 py-8"><Link to="/" className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-slate-400"><ArrowLeft className="h-4 w-4"/> Back</Link>{!isSupabaseConfigured?<SetupRequired/>:loading?<PageSkeleton/>:error?<ErrorState error={error} onRetry={()=>refresh().catch(()=>{})}/>:data?<article className="surface p-6 sm:p-10"><div className="flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-xl bg-gold-500/10 text-gold-400"><FileText className="h-5 w-5"/></span><div><h1 className="text-2xl font-extrabold sm:text-3xl">{data.title}</h1><p className="mt-1 text-xs text-slate-500">Version {data.version} · Effective {formatDate(data.effective_at)}</p></div></div><div className="mt-8 whitespace-pre-wrap text-sm leading-8 text-slate-300">{data.content}</div></article>:<EmptyState title="Document not published" description="This legal document is not currently available. Contact support before proceeding with any affected action."/>}</div></main>}
