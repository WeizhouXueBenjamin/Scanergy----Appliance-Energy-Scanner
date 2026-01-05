// Map frontend form data to backend scanned image update/create payloads.
import type { ScannedImageRow } from "@/types/appliance"

export function mapEditedFieldsToBackend(edited: Partial<ScannedImageRow>): Record<string, any> {
  const payload: Record<string, any> = {}
  if ("model" in edited) payload.appliance_model = edited.model
  if ("sku" in edited) payload.sku = edited.sku
  if ("brand" in edited) payload.brand = edited.brand
  if ("volts" in edited) payload.voltage = edited.volts
  if ("amps" in edited) payload.current = edited.amps
  if ("watts" in edited) payload.wattage = edited.watts
  if ("surgeFactor" in edited) payload.surge = edited.surgeFactor
  if ("powerFactor" in edited) payload.power_factor = edited.powerFactor
  if ("isAC" in edited) payload.voltage_type = edited.isAC ? "AC" : "DC"
  if ("dailyHours" in edited) payload.hours_per_day = edited.dailyHours
  if ("dailyConsumption" in edited) payload.watt_hours_per_day = edited.dailyConsumption
  if ("notes" in edited) payload.notes = edited.notes
  return payload
}
