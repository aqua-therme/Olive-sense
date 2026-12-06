import { useState } from 'react'
import { LayoutDashboard, FlaskConical, Workflow, Scale, History, Menu, Leaf } from 'lucide-react'
import { useSamples } from './store'
import Dashboard from './pages/Dashboard'
import Analysis from './pages/Analysis'
import Extraction from './pages/Extraction'
import PostExtraction from './pages/PostExtraction'
import HistoryPage from './pages/HistoryPage'
const nav = [['dash', 'Overview', LayoutDashboard], ['new', 'New Sample Analysis', FlaskConical], ['extract', 'Extraction Decision Support', Workflow], ['post', 'Post-Extraction Analysis', Scale], ['history', 'Batch History', History]] as const
export default function App() {
  const [page, setPage] = useState<string>('dash'); const [open, setOpen] = useState(false); const [sel, setSel] = useState<string | null>(null)
  const { samples, setSamples, reset } = useSamples()
  const go = (p: string, id?: string) => { setPage(p); if (id) setSel(id); setOpen(false) }
  return (<div className="min-h-screen md:flex">
    <button className="btn m-3 md:hidden" onClick={() => setOpen(!open)} aria-label="Menu"><Menu size={16} /> Menu</button>
    <aside className={`${open ? 'block' : 'hidden'} w-full bg-navy p-4 text-white md:block md:min-h-screen md:w-64`}>
      <div className="mb-6 flex items-center gap-2 text-lg font-semibold"><Leaf className="text-olive" /> OLIVE SENSE</div>
      <nav className="space-y-1">{nav.map(([k, l, I]) => <button key={k} onClick={() => go(k)} className={`flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm ${page === k ? 'bg-teal' : 'hover:bg-white/10'}`}><I size={16} />{l}</button>)}</nav>
      <button onClick={() => { if (confirm('Reset to demo data?')) reset() }} className="mt-6 text-xs text-white/60 underline">Reset simulated data</button>
    </aside>
    <main className="flex-1 p-4 md:p-8">
      {page === 'dash' && <Dashboard samples={samples} go={go} />}
      {page === 'new' && <Analysis onSave={s => { setSamples(p => [s, ...p]); go('extract', s.id) }} existing={samples.map(s => s.id)} />}
      {page === 'extract' && <Extraction samples={samples} sel={sel} setSel={setSel} setSamples={setSamples} />}
      {page === 'post' && <PostExtraction samples={samples} sel={sel} setSel={setSel} setSamples={setSamples} />}
      {page === 'history' && <HistoryPage samples={samples} setSamples={setSamples} go={go} />}
    </main></div>)
}
