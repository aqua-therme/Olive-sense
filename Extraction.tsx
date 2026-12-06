import { useState } from 'react'
import { DEFAULT_EXTRACTION_CFG, recommend } from '../lib/recommend'
import { Sample } from '../lib/types'
import { Card, Conf } from '../ui'
export const Picker = ({ samples, sel, setSel }: { samples: Sample[]; sel: string | null; setSel: (s: string) => void }) => (
  <select className="inp max-w-sm" value={sel ?? ''} onChange={e => setSel(e.target.value)}><option value="" disabled>Select a sample</option>{samples.map(s => <option key={s.id} value={s.id}>{s.id}</option>)}</select>)
export default function Extraction({ samples, sel, setSel, setSamples }: { samples: Sample[]; sel: string | null; setSel: (s: string) => void; setSamples: (f: (p: Sample[]) => Sample[]) => void }) {
  const s = samples.find(x => x.id === sel); const [msg, setMsg] = useState('')
  const steps = s ? recommend(s, DEFAULT_EXTRACTION_CFG) : []
  return (<div className="mx-auto max-w-3xl space-y-4">
    <h1 className="text-2xl font-semibold">Extraction Decision Support</h1>
    <Picker samples={samples} sel={sel} setSel={setSel} />
    {!s && <p className="text-sm">Select a sample to see a rule-based recommendation.</p>}
    {s && <><Card><p className="text-sm">HT {s.cOrigMgL.toFixed(1)} mg/L · {s.volumeMl} mL · pH {s.pH} · {s.turbidity}. No validated extraction dataset is configured, so most parameters need experimental optimization. Concentration alone does not set optimal conditions.</p></Card>
      {steps.map((st, i) => <Card key={st.name} title={`${i + 1}. ${st.name}`}><div className="space-y-1 text-sm"><div><Conf c={st.confidence} /></div><p><b>Objective:</b> {st.objective}</p><p><b>Operation:</b> {st.operation}</p><ul className="list-disc pl-5">{st.params.map(p => <li key={p}>{p}</li>)}</ul><p><b>Justification:</b> {st.why}</p><p className="text-coral"><b>Verify:</b> {st.verify}</p></div></Card>)}
      <div className="noprint flex gap-2"><button className="btn" onClick={() => window.print()}>Export protocol as PDF</button>
        <button className="btn2" onClick={() => { setSamples(p => p.map(x => x.id === s.id ? { ...x, extraction: x.extraction ?? { status: 'planned' } } : x)); setMsg('Extraction marked as planned.') }}>Mark extraction as planned</button></div>
      {msg && <p role="status" className="text-sm text-teal">{msg}</p>}</>}
  </div>)
}
