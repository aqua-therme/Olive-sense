import { useState } from 'react'
import { recovery } from '../lib/calibration'
import { Sample } from '../lib/types'
import { Card, Field, Stat, Warn } from '../ui'
import { Picker } from './Extraction'
export default function PostExtraction({ samples, sel, setSel, setSamples }: { samples: Sample[]; sel: string | null; setSel: (s: string) => void; setSamples: (f: (p: Sample[]) => Sample[]) => void }) {
  const s = samples.find(x => x.id === sel)
  const [v, setV] = useState({ ec: '', ev: '', rc: '', rv: '' })
  const save = () => { if (!s) return; const n = (x: string) => (x === '' ? undefined : parseFloat(x))
    setSamples(p => p.map(x => x.id === s.id ? { ...x, extraction: { status: 'done', extractCmgL: n(v.ec), extractVolMl: n(v.ev), residualCmgL: n(v.rc), residualVolMl: n(v.rv) } } : x)) }
  const r = s ? recovery(s) : null
  return (<div className="mx-auto max-w-3xl space-y-4">
    <h1 className="text-2xl font-semibold">Post-Extraction Analysis</h1>
    <Picker samples={samples} sel={sel} setSel={setSel} />
    {s && <><Card title="Enter biosensor results (dilution-corrected, mg/L) and volumes (mL)"><div className="grid gap-3 sm:grid-cols-2">
      <Field label="Extract HT (mg/L)"><input type="number" className="inp" value={v.ec} onChange={e => setV({ ...v, ec: e.target.value })} /></Field>
      <Field label="Extract volume (mL)"><input type="number" className="inp" value={v.ev} onChange={e => setV({ ...v, ev: e.target.value })} /></Field>
      <Field label="Residual wastewater HT (mg/L)"><input type="number" className="inp" value={v.rc} onChange={e => setV({ ...v, rc: e.target.value })} /></Field>
      <Field label="Residual volume (mL)"><input type="number" className="inp" value={v.rv} onChange={e => setV({ ...v, rv: e.target.value })} /></Field></div>
      <button className="btn mt-3" disabled={!v.ec || !v.ev} onClick={save}>Calculate and save</button></Card>
      {r ? <div className="grid grid-cols-2 gap-4 lg:grid-cols-4"><Stat label="Initial HT mass" value={`${s.massMg.toFixed(1)} mg`} /><Stat label="Recovered HT mass" value={`${r.recMg.toFixed(1)} mg`} /><Stat label="Recovery yield (estimated)" value={`${r.yieldPct.toFixed(1)} %`} sub="recovered / initial mass x 100" /><Stat label="Unaccounted mass" value={r.unaccountedMg == null ? 'n/a' : `${r.unaccountedMg.toFixed(1)} mg`} sub="initial − extract − residual" /></div> : <p className="text-sm">Enter extract data to see yield.</p>}
      <Warn>Values are estimated from biosensor readings. Reliable mass balances need representative sampling, validated measurements, and consistent volume and dilution corrections.</Warn></>}
  </div>)
}
