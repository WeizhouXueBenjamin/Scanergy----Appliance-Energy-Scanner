// Types describing state and actions for the ApplianceList React context.
import type { ApplianceEntry, ApplianceFormState } from "@/types/appliance"

export type ApplianceListContextType = {
  entries: ApplianceEntry[]
  addEntry: (entry: Omit<ApplianceEntry, "id">) => void
  removeEntry: (id: string) => void
  clearAll: () => void
}

// Convenience: ApplianceListItem is a UI-friendly slice of ApplianceEntry
export type ApplianceListItemLike = Pick<ApplianceEntry, "model" | "watts" | "dailyConsumption" | "volts">

export type OCRResultsProps = {
  detectedPairs?: Array<{ volts?: number; amps?: number; watts?: number }>
  applianceForm?: ApplianceFormState
  applianceForms?: ApplianceFormState[]
}
