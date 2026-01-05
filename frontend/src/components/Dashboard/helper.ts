// Helper functions used across dashboard components.
import { normalizePairs, buildFormsFromPairs, buildSingleForm, type ApplianceFormState as OcrFormState } from "@/utils/ocr"
import { toNumber, joinNice } from "@/utils/misc"
import type { ApplianceForm } from "@/types/appliance"
import type { OcrPayload, OcrPowerPair, PreparedForms } from "@/types/ocr"

export function prepareFormsFromOcrPayload(payload: OcrPayload, imageFileName: string): PreparedForms {
  const watts = toNumber(payload.watts)
  const amps = toNumber(payload.amps)
  const surgeFactor = toNumber(payload.surgeFactor)
  const powerFactor = toNumber(payload.powerFactor)
  const model = payload.model ?? null

  const rawPairs = Array.isArray(payload.power_consumption_pairs) ? payload.power_consumption_pairs : []
  const pairs = normalizePairs(rawPairs)

  const inferredLabel = model || imageFileName.replace(/\.[^/.]+$/, "")

  let forms: OcrFormState[]
  let primaryForm: OcrFormState
  if (pairs.length > 0) {
    forms = buildFormsFromPairs(pairs, { watts, amps, surgeFactor, powerFactor, model })
    primaryForm = forms[0]
  } else {
    primaryForm = buildSingleForm({ watts, amps, surgeFactor, powerFactor, model })
    forms = [primaryForm]
  }

  return {
    pairs,
    forms,
    primaryForm,
    inferredLabel,
    model,
    numbers: { watts, amps, surgeFactor, powerFactor },
  }
}

export function computePresenceHints(payload: OcrPayload, rawPairs: OcrPowerPair[] | undefined, pairs: Array<{ volts?: number; amps?: number; watts?: number }>) {
  const watts = toNumber(payload.watts)
  const amps = toNumber(payload.amps)
  const anyPairHasAmps = (Array.isArray(rawPairs) ? rawPairs : []).some(p => toNumber(p.amps) !== undefined)
  const anyPairHasWatts = (Array.isArray(rawPairs) ? rawPairs : []).some(p => toNumber(p.watts) !== undefined)
  const hasVolts = pairs.length > 0
  const hasAmps = (amps !== undefined) || anyPairHasAmps
  const hasWatts = (watts !== undefined) || anyPairHasWatts
  const presentNames: string[] = []
  if (hasWatts) presentNames.push("watts")
  if (hasAmps) presentNames.push("amps")
  if (hasVolts) presentNames.push("volts")
  const missing: string[] = []
  if (!hasWatts) missing.push("watts")
  if (!hasAmps) missing.push("amps")
  if (!hasVolts) missing.push("volts")
  return { presentNames, missing, hasAny: presentNames.length > 0 }
}

export function composePresenceMessage(presentNames: string[], missing: string[]): string {
  const presentCount = presentNames.length
  const detectedText = presentCount === 0 ? "Detected none of watts, amps, volts." : `Detected only ${presentNames[0]}.`
  return `${detectedText} Missing: ${joinNice(missing)}. You can enter them manually or try a clearer photo.`
}

export function validateApplianceBeforeSave(appliance: ApplianceForm, applianceForms?: OcrFormState[]): string | undefined {
  const isBatch = Array.isArray(applianceForms) && (applianceForms?.length ?? 0) > 1

  if (appliance.appliance.dailyHours === undefined) {
    return "Daily Hours is required (0-24)"
  }

  if (isBatch) {
    const invalid = (applianceForms || []).some((v) => {
      const voltsOk = (v.volts ?? 0) > 0
      const hasWorA = (v.watts ?? 0) > 0 || (v.amps ?? 0) > 0
      return !voltsOk || !hasWorA
    })
    if (invalid) {
      return "One or more variants are missing voltage or power/current values"
    }
  } else {
    if ((appliance.reading.watts ?? 0) <= 0) return "Enter a valid watt value"
    if ((appliance.voltage.volts ?? 0) <= 0) return "Enter a valid voltage value"
    const hasAmpsOrDerivable = (appliance.reading.amps ?? 0) > 0 || ((appliance.reading.watts ?? 0) > 0 && (appliance.voltage.volts ?? 0) > 0)
    if (!hasAmpsOrDerivable) return "Enter a valid current value or provide watts and volts"
  }

  return undefined
}
