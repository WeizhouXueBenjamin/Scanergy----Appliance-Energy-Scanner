// Service to upload images and request OCR analysis from the backend.
import { apiUrl } from "@/utils/api"

export async function analyseOcrImage(imageFile: File, apiBase?: string) {
  const formData = new FormData()
  formData.append("image", imageFile)
  const base = (apiBase ?? "").trim()
  const url = base ? `${base.replace(/\/?$/, "")}/api/v1/ocr/analyse` : apiUrl("/api/v1/ocr/analyse")
  const res = await fetch(url, { method: "POST", body: formData })
  return res
}
