export type Provenance = 'simulated' | 'manual' | 'measured'
export type Confidence = 'validated' | 'preliminary' | 'hypothetical'
export interface Extraction { status: 'planned' | 'done'; extractCmgL?: number; extractVolMl?: number; residualCmgL?: number; residualVolMl?: number }
export interface Sample {
  id: string; origin: string; site: string; date: string; system: string; volumeMl: number; description: string
  dilution: number; pH: number; tempC: number; conductivity: number; turbidity: 'clear' | 'turbid' | 'solids'
  signal: number; source: Provenance            // biosensor analytical signal (µA), NOT a concentration
  cDilMgL: number; uDilMgL: number; inRange: boolean  // HT in the diluted measured solution
  cOrigMgL: number; uOrigMgL: number; massMg: number // dilution-corrected concentration; total HT mass (mg)
  totalPhenolicsGAEgL?: number                        // total phenolics (g GAE/L) - never HT
  extraction?: Extraction; demo?: boolean
}
export interface CalibrationModel { slope: number; intercept: number; r2: number; sdBlank: number; rsdRepeat: number; linMin: number; linMax: number; date: string; simulated: boolean }
