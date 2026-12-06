import { CalibrationModel, Sample } from './types'
// Linear model: signal(µA) = slope * C(mg/L) + intercept. Placeholder values - replace with experimentally fitted ones.
export const DEFAULT_CAL: CalibrationModel = { slope: 0.045, intercept: 0.12, r2: 0.991, sdBlank: 0.02, rsdRepeat: 0.04, linMin: 5, linMax: 100, date: '2025-01-01', simulated: true }
export const lod = (c: CalibrationModel) => (3.3 * c.sdBlank) / c.slope
export const loq = (c: CalibrationModel) => (10 * c.sdBlank) / c.slope
export const concToSignal = (conc: number, c: CalibrationModel) => c.slope * conc + c.intercept
export const signalToConc = (s: number, c: CalibrationModel) => Math.max(0, (s - c.intercept) / c.slope)
export function evaluate(signal: number, dilution: number, volumeMl: number, cal: CalibrationModel) {
  const cDil = signalToConc(signal, cal)
  const uDil = 2 * Math.sqrt((cal.rsdRepeat * cDil) ** 2 + (cal.sdBlank / cal.slope) ** 2) // expanded, k=2
  const cOrig = cDil * dilution
  return { cDilMgL: cDil, uDilMgL: uDil, inRange: cDil >= cal.linMin && cDil <= cal.linMax, cOrigMgL: cOrig, uOrigMgL: uDil * dilution, massMg: cOrig * (volumeMl / 1000) }
}
// Recovery (%) = recovered HT mass / initial HT mass in processed sample x 100
export function recovery(s: Sample) {
  const e = s.extraction; if (!e || e.extractCmgL == null || e.extractVolMl == null) return null
  const rec = e.extractCmgL * e.extractVolMl / 1000
  const res = e.residualCmgL != null && e.residualVolMl != null ? e.residualCmgL * e.residualVolMl / 1000 : null
  return { recMg: rec, resMg: res, yieldPct: (rec / s.massMg) * 100, unaccountedMg: res == null ? null : s.massMg - rec - res }
}
