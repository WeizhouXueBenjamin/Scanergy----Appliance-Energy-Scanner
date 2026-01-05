// Service for appliance and voltage API interactions and helper functions.
import type { ApplianceForm } from "@/types/appliance"
import type { ApplianceFormState as Variant } from "@/types/appliance"
import { effectivePf, wattsFrom, ampsFrom } from "@/utils/power"
import type { AddEntryArgs } from "@/types/appliance"

export async function saveApplianceAndRelated(args: {
  appliance: ApplianceForm
  variants?: Variant[]
  selectedImageFile?: File
  addEntry: (entry: AddEntryArgs) => void
  apiBase: string
}): Promise<{ ok: true } | { ok: false; error: string }> {
  const { appliance, variants, selectedImageFile, addEntry, apiBase } = args

  const sanitizeReading = (reading: {
    watts?: number
    amps?: number
    wattHoursPerDay?: number
    surgeFactor?: number
    powerFactor?: number
  }) => {
    const r: any = { ...reading }
    if (r.wattHoursPerDay === undefined) delete r.wattHoursPerDay
    if (r.surgeFactor === undefined) delete r.surgeFactor
    if (r.powerFactor === undefined) delete r.powerFactor
    return r
  }

  const buildVariantPayload = (v: Variant, pfGlobal?: number) => {
    const volts = v.volts
    const isACVariant = v.isAC ?? true
    const pf = effectivePf(isACVariant, pfGlobal)
    const w = wattsFrom(v.watts, v.amps, volts, pf)
    const a = ampsFrom(v.amps, w, volts, pf)
    const whpd =
      appliance.appliance.dailyHours !== undefined && w !== undefined
        ? w * appliance.appliance.dailyHours
        : undefined
        
    return {
      voltage: { volts, isAC: isACVariant },
      appliance: { model: appliance.appliance.model, dailyHours: appliance.appliance.dailyHours },
      reading: sanitizeReading({
        watts: w,
        amps: a,
        wattHoursPerDay: whpd,
        surgeFactor: appliance.reading.surgeFactor,
        powerFactor: appliance.reading.powerFactor,
      }),
    }
  }

  const variantList: Variant[] = (Array.isArray(variants) && variants.length > 0)
    ? (variants as Variant[])
    : [{
        volts: appliance.voltage.volts,
        isAC: appliance.voltage.isAC,
        watts: appliance.reading.watts,
        amps: appliance.reading.amps,
        model: appliance.appliance.model,
        surgeFactor: appliance.reading.surgeFactor,
        powerFactor: appliance.reading.powerFactor,
      }]
  const pfGlobal = appliance.reading.powerFactor
  const bodyToSend: any = variantList.map((v) => buildVariantPayload(v, pfGlobal))

  const base = apiBase.replace(/\/?$/, "")
  const saveRes = await fetch(`${base}/api/v1/appliances/savedata`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(bodyToSend),
  })
  if (!saveRes.ok) {
    const detail = await saveRes.text().catch(() => "")
    return { ok: false, error: `Failed to save appliance (${saveRes.status}). ${detail || ""}` }
  }
  const saveResultRaw: any = await saveRes.json().catch(() => ({}))
  const saveResults: any[] = Array.isArray(saveResultRaw) ? saveResultRaw : [saveResultRaw]

  const createScannedImage = async (avId: string) => {
    const form = new FormData()
    form.append("image", selectedImageFile as File)
    form.append("av_id", avId)
    form.append("sku", "")
    form.append("brand", "")
    form.append("notes", "")
    await fetch(`${base}/api/v1/scanned-images/create-with-image`, { method: "POST", body: form })
  }
  try {
    if (selectedImageFile) {
      for (let i = 0; i < variantList.length; i++) {
        const avIdFromSave = saveResults[i]?.reading?.avId
        if (avIdFromSave) await createScannedImage(avIdFromSave)
      }
    }
  } catch (_) {
  }

  const groupId = `save-${Date.now()}`
  variantList.forEach((v) => {
    const volts = v.volts ?? 0
    const isACVariant = v.isAC ?? true
    const pf = effectivePf(isACVariant, pfGlobal)
    const w = wattsFrom(v.watts, v.amps, volts, pf) ?? 0
    const a = v.amps ?? (volts > 0 && w > 0 ? (pf ? w / (volts * pf) : w / volts) : undefined)
    const whpd =
      appliance.appliance.dailyHours !== undefined && w > 0
        ? w * (appliance.appliance.dailyHours as number)
        : (appliance.reading.wattHoursPerDay || 0)
    addEntry({
      model: appliance.appliance.model,
      groupId,
      watts: w,
      dailyConsumption: whpd,
      volts: volts,
      amps: a ?? appliance.reading.amps,
      isAC: isACVariant,
      dailyHours: appliance.appliance.dailyHours,
      surgeFactor: appliance.reading.surgeFactor,
      powerFactor: appliance.reading.powerFactor,
    })
  })

  return { ok: true }
}
