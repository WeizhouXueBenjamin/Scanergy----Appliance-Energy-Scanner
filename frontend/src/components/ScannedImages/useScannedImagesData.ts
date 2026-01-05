// Hook-like data utilities for fetching and shaping scanned images for the table.
import { useCallback, useEffect, useState } from "react"
import { API_BASE } from "@/utils/api"
import { listScannedImages } from "@/services/scannedImages"
import { mapBackendToRow } from "./mapper"
import type { ScannedImageRow } from "@/types/appliance"

export function useScannedImagesData(apiBase: string = API_BASE, enabled: boolean) {
  const [rows, setRows] = useState<ScannedImageRow[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  const fetchData = useCallback(async () => {
    if (!enabled) return
    setLoading(true)
    setError(null)
    try {
      const data = await listScannedImages(apiBase)
      setRows((data as any[]).map(mapBackendToRow))
    } catch (e: any) {
      setError(e)
    } finally {
      setLoading(false)
    }
  }, [apiBase, enabled])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const refresh = useCallback(() => {
    return fetchData()
  }, [fetchData])

  return { rows, setRows, loading, error, refresh }
}
