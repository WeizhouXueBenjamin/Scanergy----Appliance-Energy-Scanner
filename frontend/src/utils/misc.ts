// General-purpose utility helpers used across the frontend.
// Safe number coercion: returns undefined for null/undefined/NaN
export const toNumber = (v: unknown): number | undefined => {
  if (v === null || v === undefined) return undefined
  const n = typeof v === "number" ? v : Number(v)
  return Number.isFinite(n) ? n : undefined
}

// Human-friendly join: ["a"] => "a", ["a","b"] => "a and b", ["a","b","c"] => "a, b and c"
export const joinNice = (arr: string[]) =>
  arr.length <= 1 ? (arr[0] || "") : arr.length === 2 ? arr.join(" and ") : `${arr.slice(0, -1).join(", ")} and ${arr[arr.length - 1]}`

// Prefixed short ID, simple and readable (default prefix 'appl_', 10 random base36 chars)
export const genId = (prefix = "appl_", randLen = 10): string => {
  const random = Math.random().toString(36).slice(2, 2 + randLen)
  return prefix + random
}
