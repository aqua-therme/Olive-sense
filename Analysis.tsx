import { useRef, useState } from 'react'
import { CartesianGrid, Line, LineChart, ResponsiveContainer, XAxis, YAxis } from 'recharts'
import { DEFAULT_CAL, evaluate, loq, lod } from '../lib/calibration'
import { makeSimulatedDriver } from '../lib/hardware'
import { Sample } from '../lib/types'
import { Card, Field, Stat, Warn, Sim } from '../ui'
const steps = ['Sample information', 'Preparation', 'Biosensor measurement', 'Results']
export default function Analysis({ onSave, existing }: { onSave: (s: Sample) => void; existing: string[] }) {
  const cal = DEFAULT_CAL
  const [step, setStep] = useState(0); const [err, setErr] = useState('')
  const [f, setF] = useState({ id: '', origin: '', site: '', date: new Date().toISOString().slice(0, 10), system: 'unknown', vol: 500, desc: '', dil: 10, pH: 4.8, temp: 22, cond: 8, turb: 'turbid' as Sample['turbidity'] })
  const set = (k: string, v: unknown) => setF(p => ({ ...p, [k]: v }))
  const [signal, setSignal] = useState<number | null>(null); const [source, setSource] = useState<'simulated' | 'manual'>('simulated')
  const [trace, setTrace] = useState<{ t: number; s: number }[]>([]); const [running, setRunning] = useState(false); const [manual, setManual] = useState('')
  const ab = useRef<AbortController | null>(null)
  const start = async () => {
    setTrace([]); setSignal(null); setRunning(true); ab.current = new AbortController()
    try { const s = await makeSimulatedDriver(cal).acquire((t, v) => setTrace(p => [...p, { t, s: +v.toFixed(3) }]), ab.current.signal); setSignal(s); setSource('simulated') } catch { /* stopped */ }
    setRunning(false)
  }
  const next = () => {
    setErr('')
    if (step === 0) { if (!f.id.trim()) return setErr('Enter a sample ID.'); if (existing.includes(f.id.trim())) return setErr('This sample ID already exists.'); if (f.vol <= 0) return setErr('Volume must be above 0 mL.') }
    if (step === 1 && f.dil < 1) return setErr('Dilution factor must be 1 or higher.')
    if (step === 2 && signal == null) return setErr('Run or enter a measurement first.')
    setStep(step + 1)
  }
  const r = signal != null ? evaluate(signal, f.dil, f.vol, cal) : null
  const save = () => { if (!r || signal == null) return
    onSave({ id: f.id.trim(), origin: f.origin, site: f.site, date: f.date, system: f.system, volumeMl: f.vol, description: f.desc, dilution: f.dil, pH: f.pH, tempC: f.temp, conductivity: f.cond, turbidity: f.turb, signal, source, ...r }) }
  return (<div className="mx-auto max-w-3xl space-y-4">
    <h1 className="text-2xl font-semibold">New Sample Analysis</h1>
    <ol className="flex gap-2 text-xs">{steps.map((s, i) => <li key={s} className={`flex-1 rounded px-2 py-1 ${i === step ? 'bg-teal text-white' : 'bg-sage'}`}>{i + 1}. {s}</li>)}</ol>
    {err && <Warn>{err}</Warn>}
    {step === 0 && <Card title="Sample information"><div className="grid gap-3 sm:grid-cols-2">
      <Field label="Sample ID"><input className="inp" value={f.id} onChange={e => set('id', e.target.value)} /></Field>
      <Field label="Origin"><input className="inp" value={f.origin} onChange={e => set('origin', e.target.value)} /></Field>
      <Field label="Mill / production site"><input className="inp" value={f.site} onChange={e => set('site', e.target.value)} /></Field>
      <Field label="Sampling date"><input type="date" className="inp" value={f.date} onChange={e => set('date', e.target.value)} /></Field>
      <Field label="Extraction system"><select className="inp" value={f.system} onChange={e => set('system', e.target.value)}>{['traditional press', 'two-phase', 'three-phase', 'unknown'].map(o => <option key={o}>{o}</option>)}</select></Field>
      <Field label="Sample volume (mL)"><input type="number" className="inp" value={f.vol} onChange={e => set('vol', +e.target.value)} /></Field>
      <div className="sm:col-span-2"><Field label="Description"><textarea className="inp" value={f.desc} onChange={e => set('desc', e.target.value)} /></Field></div></div></Card>}
    {step === 1 && <Card title="Sample preparation"><p className="mb-3 text-sm">Homogenize, coarse-filter, clarify if needed, then dilute into the validated range ({cal.linMin}-{cal.linMax} mg/L HT in the measured solution). Record the dilution factor.</p>
      <div className="grid gap-3 sm:grid-cols-2">
      <Field label="Dilution factor (x)"><input type="number" className="inp" value={f.dil} onChange={e => set('dil', +e.target.value)} /></Field>
      <Field label="pH"><input type="number" step="0.1" className="inp" value={f.pH} onChange={e => set('pH', +e.target.value)} /></Field>
      <Field label="Temperature (°C)"><input type="number" className="inp" value={f.temp} onChange={e => set('temp', +e.target.value)} /></Field>
      <Field label="Conductivity (mS/cm)"><input type="number" className="inp" value={f.cond} onChange={e => set('cond', +e.target.value)} /></Field>
      <Field label="Clarification status"><select className="inp" value={f.turb} onChange={e => set('turb', e.target.value)}><option value="clear">clear</option><option value="turbid">turbid</option><option value="solids">visible solids</option></select></Field></div></Card>}
    {step === 2 && <Card title="Tyrosinase-MIP biosensor" tip="Tyrosinase responds to many phenolics; MIP selectivity must be validated experimentally.">
      <div className="mb-3 flex flex-wrap gap-2 text-xs"><Sim /><span>Status: {running ? 'measuring' : 'ready (simulated driver, no hardware)'}</span><span>Range {cal.linMin}-{cal.linMax} mg/L · LOD {lod(cal).toFixed(1)} · LOQ {loq(cal).toFixed(1)} mg/L</span></div>
      <div className="h-48"><ResponsiveContainer><LineChart data={trace}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="t" fontSize={11} unit=" s" /><YAxis fontSize={11} unit=" µA" /><Line dataKey="s" stroke="#145B59" dot={false} isAnimationActive={false} /></LineChart></ResponsiveContainer></div>
      <div className="mt-3 flex flex-wrap gap-2"><button className="btn" disabled={running} onClick={start}>{signal == null ? 'Start measurement' : 'Repeat measurement'}</button><button className="btn2" disabled={!running} onClick={() => ab.current?.abort()}>Stop</button></div>
      <div className="mt-3 flex items-end gap-2"><Field label="Manual signal (µA)"><input type="number" step="0.01" className="inp" value={manual} onChange={e => setManual(e.target.value)} /></Field><button className="btn2" onClick={() => { const v = parseFloat(manual); if (isNaN(v) || v < 0) return setErr('Enter a valid signal ≥ 0 µA.'); setErr(''); setSignal(v); setSource('manual') }}>Use manual value</button></div>
      {r && signal != null && <div className="mt-4 space-y-2 text-sm"><p>Signal {signal.toFixed(3)} µA → estimated {r.cDilMgL.toFixed(1)} ± {r.uDilMgL.toFixed(1)} mg/L in the measured solution (k=2).</p>
        {!r.inRange && <Warn>Signal is outside the calibration range. Adjust the dilution and repeat; the value is not reliable.</Warn>}</div>}</Card>}
    {step === 3 && r && <div className="space-y-4"><div className="grid grid-cols-2 gap-4"><Stat label="HT in original sample" value={`${r.cOrigMgL.toFixed(1)}`} sub={`± ${r.uOrigMgL.toFixed(1)} mg/L, corrected x${f.dil}`} />
      <Stat label="Total HT mass in sample" value={`${r.massMg.toFixed(1)} mg`} sub={`${f.vol} mL; mass, not concentration`} /></div>
      <Card><p className="text-sm">Source: {source === 'simulated' ? <Sim /> : 'manual signal entry'} · Calibration: placeholder model (R² {cal.r2}), not validated against HPLC. Quality: {r.inRange ? 'within range' : 'OUT OF RANGE'}.</p></Card>
      <button className="btn" onClick={save}>Save sample and get extraction recommendation</button></div>}
    <div className="flex justify-between">{step > 0 && step < 3 ? <button className="btn2" onClick={() => setStep(step - 1)}>Back</button> : <span />}{step < 3 && <button className="btn" onClick={next}>Next</button>}</div>
  </div>)
}
