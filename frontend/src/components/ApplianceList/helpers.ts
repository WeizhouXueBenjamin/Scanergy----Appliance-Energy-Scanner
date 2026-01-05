// Helper functions for transforming and selecting appliance list data.
import type { ApplianceEntry } from "@/types/appliance"

export type SortBy = "default" | "model-asc" | "model-desc" | "watts" | "voltage" | "dailyConsumption"

export const groupEntries = (filteredEntries: ApplianceEntry[]) => {
  const map = new Map<string, ApplianceEntry[]>()
  for (const e of filteredEntries) {
    const key = e.groupId || "Ungrouped"
    const list = map.get(key) || []
    list.push(e)
    map.set(key, list)
  }
  const seen = new Set<string>()
  const orderedKeys: string[] = []
  for (const e of filteredEntries) {
    const k = e.groupId || "Ungrouped"
    if (!seen.has(k)) { seen.add(k); orderedKeys.push(k) }
  }
  return { map, orderedKeys }
}

export const formatGroupLabel = (groupId: string): string => {
  if (!groupId || groupId === "Ungrouped") return "Ungrouped"
  const parts = groupId.split("-")
  const tsStr = parts[1]
  const ts = Number(tsStr)
  if (!ts || Number.isNaN(ts)) return groupId
  const d = new Date(ts)
  if (Number.isNaN(d.getTime())) return groupId
  return d.toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  })
}

export const subtotalWh = (entries: ApplianceEntry[]) => entries.reduce((s, e) => s + e.dailyConsumption, 0)
export const totalDailyWh = (entries: ApplianceEntry[]) => entries.reduce((s, e) => s + e.dailyConsumption, 0)
