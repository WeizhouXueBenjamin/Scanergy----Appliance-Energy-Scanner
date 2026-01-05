// Helpers for working with appliance variants: mapping, grouping, and calculations.
import type { ApplianceFormState } from "@/types/appliance"
import { wattsFrom, ampsFrom } from "@/utils/power"

export type VariantLike = Pick<ApplianceFormState, "watts" | "volts" | "amps" | "isAC">

// Ensure volts are positive; infer watts or amps when one is missing and volts is known
export function reconcileVariant(v: VariantLike): VariantLike {
  let { watts, volts, amps } = v
  volts = volts !== undefined ? Math.abs(volts) : volts
  const w = wattsFrom(watts, amps, volts, undefined)
  const a = ampsFrom(amps, w, volts, undefined)
  return { watts: w, volts, amps: a, isAC: v.isAC }
}
