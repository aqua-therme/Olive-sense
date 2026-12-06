import { useEffect, useState } from 'react'
import { Sample } from './lib/types'
import { evaluate, DEFAULT_CAL } from './lib/calibration'
const KEY = 'olive-sense:samples'
const seed = (id: string, signal: number, dil: number, vol: number, extra: Partial<Sample> = {}): Sample => ({
  id, origin: 'Demo mill', site: 'Simulated site', date: '2025-01-15', system: 'three-phase', volumeMl: vol, description: 'Illustrative demo sample',
  dilution: dil, pH: 4.8, tempC: 22, conductivity: 8, turbidity: 'turbid', signal, source: 'simulated', demo: true,
  ...evaluate(signal, dil, vol, DEFAULT_CAL), ...extra })
// Hackazyme context: pH 4.8, total phenolics ~4 g GAE/L (kept separate from HT).
const SEED: Sample[] = [seed('OMW-DEMO-001', 1.6, 10, 500, { totalPhenolicsGAEgL: 4, description: 'Hackazyme-style OMW (pH 4.8, ~4 g GAE/L total phenolics - not HT)' }),
  seed('OMW-DEMO-002', 2.4, 10, 250), seed('OMW-DEMO-003', 0.9, 5, 1000, { turbidity: 'clear' })]
export function useSamples() {
  const [samples, set] = useState<Sample[]>(() => { try { const r = localStorage.getItem(KEY); return r ? JSON.parse(r) : SEED } catch { return SEED } })
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(samples)) } catch { /* storage unavailable */ } }, [samples])
  return { samples, setSamples: set, reset: () => set(SEED) }
}
