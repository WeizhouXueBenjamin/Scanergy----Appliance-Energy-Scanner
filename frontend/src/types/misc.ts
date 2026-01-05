// Shared miscellaneous TypeScript types and small helpers.
export type ErrorState = {
  dailyHours?: boolean
  surgeFactor?: boolean
  powerFactor?: boolean
}

export type FiltersPopoverProps = {
  filterType: "None" | "AC" | "DC"
  setFilterType: (v: "None" | "AC" | "DC") => void
  filterVoltageMin: number | null
  filterVoltageMax: number | null
  setFilterVoltageMin: (n: number | null) => void
  setFilterVoltageMax: (n: number | null) => void
  filterPowerMin: number | null
  filterPowerMax: number | null
  setFilterPowerMin: (n: number | null) => void
  setFilterPowerMax: (n: number | null) => void
  filterWhMin: number | null
  filterWhMax: number | null
  setFilterWhMin: (n: number | null) => void
  setFilterWhMax: (n: number | null) => void
  resetFilters: () => void
}
