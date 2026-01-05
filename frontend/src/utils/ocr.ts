// Utilities for handling OCR results: parsing, mapping, and formatting.
export type OcrPair = { volts?: number; amps?: number; watts?: number; isAC?: boolean }

import { toNumber, joinNice } from "@/utils/misc"
import { deriveIsACByVoltage } from "@/utils/power"
import type { ApplianceFormState, BuildFormsOptions } from "@/types/appliance"

export const normalizePairs = (pairs: Array<{ volts?: any; amps?: any; watts?: any; isAC?: any }> | undefined | null): OcrPair[] => {
  const rawPairs = Array.isArray(pairs) ? pairs : []
  return rawPairs
    .map((p) => ({ volts: toNumber(p.volts), amps: toNumber(p.amps), watts: toNumber(p.watts), isAC: typeof p.isAC === "boolean" ? p.isAC : undefined }))
    .filter((p) => typeof p.volts === "number" && Number.isFinite(p.volts as number))
}

export { joinNice, type ApplianceFormState };

// AC/DC inference moved to utils/power for reuse

export const buildFormsFromPairs = (pairs: OcrPair[], opts: BuildFormsOptions): ApplianceFormState[] => {
  const { watts, amps, surgeFactor, powerFactor, model } = opts
  return pairs.map((p) => {
    const vPos = Math.abs((p.volts as number) || 0)

    // Determine AC/DC preference: explicit on pair, else derive from voltage
    const variantIsAC = (typeof p.isAC === "boolean" ? p.isAC : deriveIsACByVoltage(p.volts))

    // Power factor applies only to AC and only when provided
    const pf = variantIsAC && powerFactor !== undefined ? powerFactor : undefined

    const computeWatts = (): number | undefined => {
      if (watts !== undefined) return watts
      if (p.watts !== undefined) return p.watts
      if (p.amps !== undefined && vPos > 0) {
        return pf ? (p.amps as number) * vPos * pf : (p.amps as number) * vPos
      }
      return undefined
    }

    const w = computeWatts()

    const computeAmps = (): number | undefined => {
      if (p.amps !== undefined) return p.amps
      if (amps !== undefined) return amps
      if (w !== undefined && vPos > 0) {
        return pf ? (w as number) / (vPos * pf) : (w as number) / vPos
      }
      return undefined
    }

    const a = computeAmps()

    return {
      model: model ?? undefined,
      watts: w ?? undefined,
      volts: vPos,
      isAC: variantIsAC,
      amps: a ?? undefined,
      dailyHours: undefined,
      surgeFactor: surgeFactor ?? undefined,
      powerFactor: powerFactor ?? undefined,
    }
  })
}

export const buildSingleForm = (opts: BuildFormsOptions): ApplianceFormState => {
  const { watts, amps, surgeFactor, powerFactor, model } = opts
  return {
    model: model ?? undefined,
    watts: watts ?? undefined,
    volts: undefined,
    isAC: undefined,
    amps: amps,
    dailyHours: undefined,
    surgeFactor: surgeFactor ?? undefined,
    powerFactor: powerFactor ?? undefined,
  }
}
