// Map backend scanned image records to frontend view models.
import type { ScannedImageRow } from "@/types/appliance"

export function mapBackendToRow(row: any): ScannedImageRow {
  return {
    id: row.id,
    imageUrl: row.image_url,
    model: row.appliance_model,
    sku: row.sku,
    brand: row.brand,
    volts: row.voltage,
    amps: row.current,
    watts: row.wattage,
    surgeFactor: row.surge,
    powerFactor: row.power_factor,
    isAC: (row.voltage_type || "").toUpperCase() === "AC",
    dailyHours: row.hours_per_day,
    dailyConsumption: row.watt_hours_per_day,
    notes: row.notes,
    createdAt: row.created_at,
  }
}
