// HTTP client wrapper and API helper functions (auth headers, base URLs, etc.).
// Centralized API base and URL helper to avoid repeating env fallbacks

export const API_BASE: string = (import.meta.env?.VITE_API_URL as string | undefined) || "http://3.106.34.76:8000"

export const apiUrl = (path: string): string => {
  const p = path.startsWith("/") ? path : `/${path}`
  return `${API_BASE}${p}`
}
