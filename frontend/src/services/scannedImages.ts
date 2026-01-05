// Service functions for scanned images API calls and related data helpers.
import { API_BASE } from "@/utils/api"

export type ScannedImageUpdatePayload = Record<string, any>

const baseUrl = (apiBase?: string) => (apiBase || API_BASE).replace(/\/?$/, "")

export async function listScannedImages(apiBase?: string) {
  const base = baseUrl(apiBase)
  const res = await fetch(`${base}/api/v1/scanned-images`)
  if (!res.ok) throw new Error(`Failed to list scanned images (${res.status})`)
  return res.json()
}

export async function updateScannedImage(id: string, payload: ScannedImageUpdatePayload, apiBase?: string) {
  const base = baseUrl(apiBase)
  const res = await fetch(`${base}/api/v1/scanned-images/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  })
  return res
}

export async function deleteScannedImage(id: string, apiBase?: string) {
  const base = baseUrl(apiBase)
  const res = await fetch(`${base}/api/v1/scanned-images/${id}`, { method: "DELETE" })
  return res
}
