import { Confidence, Sample } from './types'
export interface ExtractionConfig { validated: { resinRatio?: string; pH?: string; yieldPct?: number } } // fill from experimental data
export const DEFAULT_EXTRACTION_CFG: ExtractionConfig = { validated: {} }
export interface Step { name: string; objective: string; operation: string; params: string[]; why: string; confidence: Confidence; verify: string }
const NEED = 'Experimental optimization required.'
export function recommend(s: Sample, cfg: ExtractionConfig): Step[] {
  const complex = s.turbidity !== 'clear' || s.conductivity > 10
  const dilute = s.cOrigMgL < 50
  const v = cfg.validated
  return [
    { name: 'Pretreatment and clarification', objective: 'Remove suspended solids and colloids that foul resin.',
      operation: s.turbidity === 'clear' ? 'Fine filtration only' : 'Centrifugation / microfiltration before adsorption',
      params: [`Turbidity: ${s.turbidity}`, `Conductivity: ${s.conductivity} mS/cm`], confidence: 'preliminary',
      why: complex ? 'Solids or high ionic load raise fouling risk in packed-bed adsorption.' : 'Sample appears clear; fouling risk is lower.', verify: 'Check HT loss during clarification (re-measure filtrate).' },
    { name: 'Macroporous resin adsorption', objective: 'Capture HT from the wastewater matrix.',
      operation: dilute ? 'Adsorption may be inefficient at this HT level; consider pre-concentration' : 'Batch or column adsorption',
      params: ['Candidates to screen: Amberlite XAD-16, XAD-4, Diaion HP-20, Sepabeads SP207', `Sample:resin ratio: ${v.resinRatio ?? NEED}`, `Operating pH (sample ${s.pH}): ${v.pH ?? NEED}`],
      confidence: v.resinRatio ? 'validated' : 'hypothetical', why: 'Resin choice, ratio and pH depend on competition from other phenolics and sugars; HT concentration alone cannot set them.', verify: 'Run resin screening with HPLC-confirmed HT.' },
    { name: 'Desorption', objective: 'Release HT from the resin.', operation: 'Ethanol/water system (screen concentration and volume)',
      params: ['Solvent concentration: ' + NEED, 'Desorption time: ' + NEED], confidence: 'preliminary', why: 'Alcohol-water systems are commonly screened for polyphenol elution; fit must be tested.', verify: 'Measure recovery per fraction.' },
    { name: 'Extract concentration', objective: 'Reduce solvent and raise HT content.', operation: 'Low-temperature vacuum evaporation, protected from light and oxygen',
      params: ['Temperature limit: ' + NEED], confidence: 'preliminary', why: 'HT is oxidation-prone.', verify: 'Check HT stability across evaporation.' },
    { name: 'Additional purification', objective: 'Raise extract purity if needed.', operation: complex ? 'Likely needed (second resin pass or other polishing step)' : 'Decide from extract purity',
      params: ['Expected recovery: ' + (v.yieldPct != null ? v.yieldPct + ' %' : NEED)], confidence: 'hypothetical', why: 'Complex matrices usually co-extract other phenolics.', verify: 'Determine HT content (%) of extract by HPLC.' },
    { name: 'Final characterization', objective: 'Quantify product quality and mass balance.', operation: 'Biosensor re-measurement of extract and depleted wastewater, HPLC confirmation',
      params: ['Outputs: recovery yield %, extract HT content %'], confidence: 'preliminary', why: 'Biosensor results require reference-method validation.', verify: 'Representative sampling; consistent dilution and volume corrections.' }
  ]
}
