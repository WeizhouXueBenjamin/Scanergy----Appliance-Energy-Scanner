// Sorting helpers for scanned images table columns.
import type { ScannedImageRow } from "@/types/appliance"

export function sortRows(rows: ScannedImageRow[], sortColumn: keyof ScannedImageRow | null, sortDirection: "asc" | "desc"): ScannedImageRow[] {
  if (!sortColumn) return rows
  return [...rows].sort((a, b) => {
    const aVal = a[sortColumn]
    const bVal = b[sortColumn]

    if (sortColumn === "isAC") {
      const aIsAC = Boolean(aVal)
      const bIsAC = Boolean(bVal)
      if (aIsAC === bIsAC) return 0
      if (aIsAC && !bIsAC) return sortDirection === "asc" ? -1 : 1
      if (!aIsAC && bIsAC) return sortDirection === "asc" ? 1 : -1
      return 0
    }

    if (typeof aVal === "string" && typeof bVal === "string") {
      return sortDirection === "asc" ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal)
    }
    if (typeof aVal === "number" && typeof bVal === "number") {
      return sortDirection === "asc" ? aVal - bVal : bVal - aVal
    }
    return 0
  })
}
