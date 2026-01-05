// Hook to run OCR analysis on images and manage request state/results.
import { useState, useCallback } from "react"
import { analyseOcrImage } from "@/services/ocr"
import { API_BASE } from "@/utils/api"
import {
  prepareFormsFromOcrPayload,
  computePresenceHints,
} from "@/components/Dashboard/helper"

import type { OcrAnalyzeResult, OcrPayload } from "@/types/ocr"

export function useOcrAnalysis() {
  const [loading, setLoading] = useState(false)

  const analyze = useCallback(async (imageFile: File): Promise<OcrAnalyzeResult> => {
    if (!imageFile) return { ok: false, status: 0, error: "No file provided" }
    setLoading(true)
    try {
      const res = await analyseOcrImage(imageFile, API_BASE)
      if (!res.ok) {
        const detail = await res.text().catch(() => "")
        return { ok: false, status: res.status, error: detail || "OCR request failed" }
      }
      const raw: any = await res.json()
      const payload = raw as OcrPayload
      const prepared = prepareFormsFromOcrPayload(payload, imageFile.name)
      const rawPairs = Array.isArray(payload.power_consumption_pairs) ? payload.power_consumption_pairs : []
      const presence = computePresenceHints(payload, rawPairs, prepared.pairs)
      return { ok: true, payload, prepared, presence, rawPairs }
    } catch {
      return { ok: false, status: 0, error: "Failed to connect to backend" }
    } finally {
      setLoading(false)
    }
  }, [])

  return { analyze, loading }
}
