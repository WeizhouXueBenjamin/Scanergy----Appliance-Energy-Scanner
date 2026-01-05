// Helper functions for scanned images CRUD and selections.
import type { ScannedImageRow } from "@/types/appliance"

export const ROWS_PER_PAGE = 10

export function formatGroupLabel(iso?: string): string {
  if (!iso) return "Unknown time"
  const d = new Date(iso)
  if (isNaN(d.getTime())) return "Unknown time"
  return d.toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  })
}

export function groupKey(iso?: string): string {
  if (!iso) return "unknown"
  const d = new Date(iso)
  if (isNaN(d.getTime())) return "unknown"
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  const h = String(d.getHours()).padStart(2, '0')
  const min = String(d.getMinutes()).padStart(2, '0')
  return `${y}-${m}-${day} ${h}:${min}`
}

export function groupRowsForPage(paginatedRows: ScannedImageRow[]): { label: string; rows: ScannedImageRow[] }[] {
  const map = new Map<string, { label: string; rows: ScannedImageRow[] }>()
  const order: string[] = []
  for (const r of paginatedRows) {
    const key = groupKey(r.createdAt)
    if (!map.has(key)) {
      map.set(key, { label: formatGroupLabel(r.createdAt), rows: [] })
      order.push(key)
    }
    map.get(key)!.rows.push(r)
  }
  return order.map(k => map.get(k)!)
}
