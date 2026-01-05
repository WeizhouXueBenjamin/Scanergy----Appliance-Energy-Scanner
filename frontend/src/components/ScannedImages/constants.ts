// Constants used across scanned images table and admin workflows.
import type { ScannedImageRow } from "@/types/appliance"

export const scannedImagesColumns: Array<{
  label: string
  key: keyof ScannedImageRow | "actions"
  sortable: boolean
  type?: "string" | "number" | "acdc"
}> = [
  { label: "Image", key: "imageUrl", sortable: false },
  { label: "Model", key: "model", sortable: true, type: "string" },
  { label: "SKU", key: "sku", sortable: true, type: "string" },
  { label: "Brand", key: "brand", sortable: true, type: "string" },
  { label: "Volts", key: "volts", sortable: true, type: "number" },
  { label: "Amps", key: "amps", sortable: true, type: "number" },
  { label: "Watts", key: "watts", sortable: true, type: "number" },
  { label: "Surge Factor", key: "surgeFactor", sortable: true, type: "number" },
  { label: "Power Factor", key: "powerFactor", sortable: true, type: "number" },
  { label: "AC / DC", key: "isAC", sortable: true, type: "acdc" },
  { label: "Daily Hours", key: "dailyHours", sortable: true, type: "number" },
  { label: "Watt-hours/Day", key: "dailyConsumption", sortable: true, type: "number" },
  { label: "Notes", key: "notes", sortable: false },
  { label: "", key: "actions", sortable: false },
]

export const scannedImagesCsvHeaders = [
  { label: "Model", key: "model" },
  { label: "SKU", key: "sku" },
  { label: "Brand", key: "brand" },
  { label: "Volts", key: "volts" },
  { label: "Amps", key: "amps" },
  { label: "Watts", key: "watts" },
  { label: "Surge Factor", key: "surgeFactor" },
  { label: "Power Factor", key: "powerFactor" },
  { label: "AC / DC", key: "acLabel" },
  { label: "Daily Hours", key: "dailyHours" },
  { label: "Watt-hours/Day", key: "dailyConsumption" },
  { label: "Notes", key: "notes" },
]
