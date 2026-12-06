import { ReactNode } from 'react'
import { Info } from 'lucide-react'
import { Confidence } from './lib/types'
export const Card = ({ title, children, tip }: { title?: string; children: ReactNode; tip?: string }) => (
  <section className="rounded-lg border border-navy/10 bg-white p-5 shadow-sm">
    {title && <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold">{title}{tip && <span title={tip}><Info size={14} className="text-teal" /></span>}</h3>}{children}</section>)
export const Stat = ({ label, value, sub, tip }: { label: string; value: string; sub?: string; tip?: string }) => (
  <div className="rounded-lg border border-navy/10 bg-white p-4" title={tip}><div className="text-xs text-navy/60">{label}</div><div className="mt-1 font-mono text-2xl">{value}</div>{sub && <div className="text-xs text-navy/60">{sub}</div>}</div>)
const cc: Record<Confidence, string> = { validated: 'bg-olive text-white', preliminary: 'bg-sage text-navy', hypothetical: 'bg-coral/20 text-coral' }
export const Conf = ({ c }: { c: Confidence }) => <span className={`rounded px-2 py-0.5 text-xs ${cc[c]}`}>{c}</span>
export const Sim = () => <span className="rounded bg-coral/20 px-2 py-0.5 text-xs font-medium text-coral">SIMULATED DATA</span>
export const Field = ({ label, children }: { label: string; children: ReactNode }) => <label className="block text-sm"><span className="mb-1 block text-navy/70">{label}</span>{children}</label>
export const Warn = ({ children }: { children: ReactNode }) => <div role="alert" className="rounded-md border border-coral/40 bg-coral/10 p-3 text-sm">{children}</div>
