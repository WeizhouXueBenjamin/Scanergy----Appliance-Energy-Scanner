// Types for appliances, variants, and related energy/specification data.
type Base1 = {
  surgeFactor?: number
  powerFactor?: number
}

type Base2 = {
  watts: number
  volts: number
}

type Base3 = {
  model: string
  dailyConsumption: number
}

type Base4 = {
  isAC?: boolean
  amps?: number
  groupId?: string
  dailyHours?: number
}

export type ScannedImageRow = Base1 & Base2 & Base3 & {
  id: string
  imageUrl: string
  sku: string
  brand: string
  amps: number
  isAC: boolean
  dailyHours: number
  notes?: string
  createdAt?: string
}

export type AddEntryArgs = Base1 & Base2 & Base3 & Base4

// Shared entry shape used across context, routes, and UI
export type ApplianceEntry = AddEntryArgs & {
  id: string
}

// UI-side form state captured when building an appliance from OCR/manual input
export type BuildFormsOptions = Base1 & {
  isAC?: boolean
  watts?: number
  amps?: number
  model?: string | null
}

// UI-side form state captured when building an appliance from OCR/manual input
export type ApplianceFormState = BuildFormsOptions & {
  volts?: number
  dailyHours?: number
  dailyConsumption?: number
}

// Strict type for saving/backend
export type ApplianceForm = {
  voltage: {
    voltageId?: string
    volts: number
    isAC: boolean
  }
  appliance: {
    applianceId?: string
    model: string
    dailyHours?: number
  }
  reading: {
    avId?: string 
    watts: number
    amps: number
    wattHoursPerDay?: number
    surgeFactor?: number
    powerFactor?: number
  }
}

// Convenience: ApplianceListItem is a UI-friendly slice of ApplianceEntry
// moved to types/appliance-list-context.ts