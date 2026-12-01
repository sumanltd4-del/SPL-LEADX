import { Search, SlidersHorizontal } from 'lucide-react'
import { useEffect, useState } from 'react'
import { CampaignCard } from '../../components/campaigns/CampaignCard'
import { PageHeader } from '../../components/ui/PageHeader'
import { Tabs } from '../../components/ui/Tabs'
import { EmptyState, ErrorState, Skeleton } from '../../components/ui/StateViews'
import { campaignCategories } from '../../data/constants'
import { getCampaigns } from '../../services/api'

export default function CampaignsPage() {
  const [query, setQuery] = useState('')
  const [debounced, setDebounced] = useState('')
  const [category, setCategory] = useState('all')
  const [filter, setFilter] = useState('all')
  const [state, setState] = useState({ data: [], loading: true, error: null })
  useEffect(() => { const timer = setTimeout(() => setDebounced(query), 300); return () => clearTimeout(timer) }, [query])
  useEffect(() => {
    let active = true; setState((current) => ({ ...current, loading: true, error: null }))
    getCampaigns({ search: debounced, category, filter }).then((data) => { if (active) setState({ data, loading: false, error: null }) }).catch((error) => { if (active) setState((current) => ({ ...current, loading: false, error })) })
    return () => { active = false }
  }, [debounced, category, filter])
  return <div className="page-wrap"><PageHeader title="Explore offers" subtitle="Choose campaigns that fit your network and review every eligibility rule before submitting."/><div className="surface mb-5 p-3 sm:p-4"><div className="flex flex-col gap-3 sm:flex-row"><label className="relative flex-1"><span className="sr-only">Search campaigns</span><Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"/><input className="field-input pl-10" placeholder="Search title, brand, or category" value={query} onChange={(event) => setQuery(event.target.value)}/></label><label className="relative sm:w-48"><span className="sr-only">Category</span><SlidersHorizontal className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"/><select className="field-input appearance-none pl-10" value={category} onChange={(event) => setCategory(event.target.value)}><option value="all">All categories</option>{campaignCategories.map((item) => <option key={item} value={item}>{item}</option>)}</select></label></div><Tabs className="mt-3" value={filter} onChange={setFilter} items={[{id:'all',label:'All live'}, {id:'featured',label:'Featured'}, {id:'new',label:'New'}, {id:'reward',label:'Highest reward'}]}/></div>{state.loading ? <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{Array.from({length:6}).map((_,index)=><Skeleton key={index} className="h-56"/>)}</div> : state.error ? <ErrorState error={state.error}/> : state.data.length ? <><p className="mb-3 text-xs font-semibold text-slate-500">{state.data.length} live {state.data.length === 1 ? 'campaign' : 'campaigns'}</p><div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{state.data.map((campaign,index)=><CampaignCard key={campaign.id} campaign={campaign} index={index}/>)}</div></> : <EmptyState title="No campaigns match" description="Try a different search or filter. Only live, visible campaigns are shown."/>}</div>
}
