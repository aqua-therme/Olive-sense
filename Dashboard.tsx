import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Sample } from '../lib/types'
import { Card, Stat, Sim } from '../ui'
const flow = ['OMW Sample', 'Sample Preparation', 'Biosensor Analysis', 'Software Interpretation', 'Extraction Recommendation', 'Post-Extraction QC']
export default function Dashboard({ samples, go }: { samples: Sample[]; go: (p: string, id?: string) => void }) {
  const avg = samples.length ? samples.reduce((a, s) => a + s.cOrigMgL, 0) / samples.length : 0
  const recent = samples.slice(0, 8).reverse().map(s => ({ id: s.id, ht: +s.cOrigMgL.toFixed(1) }))
  const last = samples[0]
  return (<div className="space-y-6">
    <div className="flex flex-wrap items-center justify-between gap-3"><h1 className="text-2xl font-semibold">Hydroxytyrosol analysis and recovery</h1><button className="btn" onClick={() => go('new')}>New Sample Analysis</button></div>
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      <Stat label="Samples analyzed" value={String(samples.length)} />
      <Stat label="Mean HT concentration" value={avg.toFixed(1)} sub="mg/L (dilution-corrected, estimated)" tip="Hydroxytyrosol concentration, not total phenolics" />
      <Stat label="Extraction recommendations" value={String(samples.length)} sub="rule-based, preliminary" />
      <Stat label="Latest sample" value={last?.id ?? '-'} sub={last ? `${last.cOrigMgL.toFixed(1)} ± ${last.uOrigMgL.toFixed(1)} mg/L` : 'No analyses yet'} />
    </div>
    <Card title="Workflow"><ol className="flex flex-wrap gap-2 text-sm">{flow.map((f, i) => <li key={f} className="rounded-md bg-sage px-3 py-2">{i + 1}. {f}</li>)}</ol></Card>
    <Card title="HT concentration, recent samples (mg/L)" tip="Estimated from biosensor signal via the calibration model. Not HPLC-validated.">
      {recent.length ? <div className="h-64"><ResponsiveContainer><BarChart data={recent}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="id" fontSize={11} /><YAxis fontSize={11} /><Tooltip /><Bar dataKey="ht" fill="#145B59" /></BarChart></ResponsiveContainer></div> : <p className="text-sm">No samples yet. Start with New Sample Analysis.</p>}</Card>
    <Card title="Recent samples"><ul className="divide-y text-sm">{samples.slice(0, 5).map(s => <li key={s.id} className="flex items-center justify-between py-2"><span>{s.id} {s.demo && <Sim />}</span><span className="font-mono">{s.cOrigMgL.toFixed(1)} mg/L</span></li>)}</ul></Card>
  </div>)
}
