import { useState } from 'react'
import { recovery } from '../lib/calibration'
import { Sample } from '../lib/types'
import { Card, Sim } from '../ui'
export default function HistoryPage({ samples, setSamples, go }: { samples: Sample[]; setSamples: (f: (p: Sample[]) => Sample[]) => void; go: (p: string, id?: string) => void }) {
  const [q, setQ] = useState(''); const [cmp, setCmp] = useState<string[]>([])
  const rows = samples.filter(s => (s.id + s.origin + s.site).toLowerCase().includes(q.toLowerCase()))
  const csv = () => {
    const h = 'id,origin,date,HT_mg_per_L,uncertainty_mg_per_L,HT_mass_mg,source,extraction_status,yield_pct'
    const b = samples.map(s => [s.id, s.origin, s.date, s.cOrigMgL.toFixed(2), s.uOrigMgL.toFixed(2), s.massMg.toFixed(2), s.source, s.extraction?.status ?? 'none', recovery(s)?.yieldPct.toFixed(1) ?? ''].map(x => `"${x}"`).join(','))
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([[h, ...b].join('\n')], { type: 'text/csv' })); a.download = 'olive-sense.csv'; a.click() }
  const picked = samples.filter(s => cmp.includes(s.id))
  return (<div className="space-y-4">
    <div className="flex flex-wrap items-center justify-between gap-2"><h1 className="text-2xl font-semibold">Batch History</h1><button className="btn" onClick={csv} disabled={!samples.length}>Export CSV</button></div>
    <input className="inp max-w-sm" placeholder="Search samples" value={q} onChange={e => setQ(e.target.value)} aria-label="Search" />
    <div className="overflow-x-auto rounded-lg border border-navy/10 bg-white"><table className="w-full text-sm"><thead className="bg-mist text-left"><tr>{['', 'Sample', 'Origin', 'Date', 'HT (mg/L)', 'Extraction', ''].map((h, i) => <th key={i} className="p-2">{h}</th>)}</tr></thead>
      <tbody>{rows.map(s => <tr key={s.id} className="border-t"><td className="p-2"><input type="checkbox" aria-label={`Compare ${s.id}`} checked={cmp.includes(s.id)} onChange={e => setCmp(e.target.checked ? [...cmp, s.id] : cmp.filter(x => x !== s.id))} /></td>
        <td className="p-2">{s.id} {s.demo && <Sim />}</td><td className="p-2">{s.origin}</td><td className="p-2">{s.date}</td><td className="p-2 font-mono">{s.cOrigMgL.toFixed(1)} ± {s.uOrigMgL.toFixed(1)}</td><td className="p-2">{s.extraction?.status ?? 'not started'}</td>
        <td className="space-x-2 p-2"><button className="underline" onClick={() => go('extract', s.id)}>Open</button><button className="text-coral underline" onClick={() => { if (confirm(`Delete ${s.id}?`)) setSamples(p => p.filter(x => x.id !== s.id)) }}>Delete</button></td></tr>)}</tbody></table>
      {!rows.length && <p className="p-4 text-sm">No samples match.</p>}</div>
    {picked.length >= 2 && <Card title="Comparison">{picked.map(s => <p key={s.id} className="text-sm">{s.id}: {s.cOrigMgL.toFixed(1)} mg/L, {s.massMg.toFixed(1)} mg total, pH {s.pH}</p>)}</Card>}
  </div>)
}
