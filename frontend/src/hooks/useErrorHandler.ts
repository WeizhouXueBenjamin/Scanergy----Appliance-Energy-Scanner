// Hook providing centralized error handling and toast notifications.
import useCustomToast from "@/hooks/useCustomToast"
import type { ApiError } from "@/client"

// Provides a safe error handler that complies with React Hook rules.
export default function useErrorHandler() {
  const { showErrorToast } = useCustomToast()

  return (err: unknown) => {
    try {
      // ApiError from generated client: prefer body.detail
      const apiErr = err as Partial<ApiError> & { body?: any }
      const detail = apiErr?.body?.detail
      if (typeof detail === "string" && detail.trim().length > 0) {
        showErrorToast(detail)
        return
      }
      if (Array.isArray(detail) && detail.length > 0) {
        const first = detail[0]
        const msg = typeof first === "string" ? first : (first as any)?.msg
        if (msg) {
          showErrorToast(msg)
          return
        }
      }

      // Regular Error
      if (err instanceof Error && err.message) {
        showErrorToast(err.message)
        return
      }

      // String-like
      if (typeof err === "string" && err.trim().length > 0) {
        showErrorToast(err)
        return
      }
    } catch (e) {
      // eslint-disable-next-line no-console
      console.warn("Failed to parse error:", e)
    }

    showErrorToast("Something went wrong.")
  }
}
