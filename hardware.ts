// Replace the simulated driver with a Web Serial / WebSocket / REST driver for a real potentiostat or microcontroller.
import { CalibrationModel } from './types'
import { concToSignal } from './calibration'
export interface BiosensorDriver { name: string; isSimulated: boolean; acquire(onPoint: (t: number, s: number) => void, abort: AbortSignal): Promise<number> }
const sleep = (ms: number) => new Promise(r => setTimeout(r, ms))
export const makeSimulatedDriver = (cal: CalibrationModel): BiosensorDriver => ({
  name: 'Simulated tyrosinase-MIP biosensor (no hardware connected)', isSimulated: true,
  async acquire(onPoint, abort) {
    const target = concToSignal(10 + Math.random() * 80, cal); const pts: number[] = []
    for (let i = 0; i < 30; i++) {
      if (abort.aborted) throw new Error('aborted')
      const s = target * (1 - Math.exp(-i / 5)) + (Math.random() - 0.5) * cal.sdBlank * 2
      pts.push(s); onPoint(i * 0.2, s); await sleep(200)
    }
    return pts.slice(-6).reduce((a, b) => a + b, 0) / 6
  }
})
