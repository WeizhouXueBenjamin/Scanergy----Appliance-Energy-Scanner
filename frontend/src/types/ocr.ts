// TypeScript types for OCR request payloads and parsed response structures.
import type { NumericLike } from "@/types/common"

export type OcrPowerPair = { volts?: NumericLike; amps?: NumericLike; watts?: NumericLike; isAC?: boolean | null }

export type OcrPayload = {
  power_consumption_pairs?: OcrPowerPair[] | null
  model?: string | null
  watts?: NumericLike
  amps?: NumericLike
  surgeFactor?: NumericLike
  powerFactor?: NumericLike
  message?: string
}

export type PreparedForms = {
  pairs: Array<{ volts?: number; amps?: number; watts?: number }>
  forms: any[]
  primaryForm: any
  inferredLabel: string
  model: string | null
  numbers: {
    watts?: number
    amps?: number
    surgeFactor?: number
    powerFactor?: number
  }
}

export type OcrAnalyzeOk = {
  ok: true
  payload: OcrPayload
  prepared: ReturnType<typeof import("@/components/Dashboard/helper").prepareFormsFromOcrPayload>
  presence: ReturnType<typeof import("@/components/Dashboard/helper").computePresenceHints>
  rawPairs: OcrPowerPair[]
}

export type OcrAnalyzeErr = {
  ok: false
  status: number
  error?: string
}

export type OcrAnalyzeResult = OcrAnalyzeOk | OcrAnalyzeErr
