import { describe, it, expect } from "vitest"
import { reconcileVariant } from "@/utils/variants"

describe("reconcileVariant", () => {
  it("keeps volts positive", () => {
    const out = reconcileVariant({ volts: -12, amps: 2, watts: undefined })
    expect(out.volts).toBe(12)
  })

  it("derives watts from volts and amps", () => {
    const out = reconcileVariant({ volts: 10, amps: 2, watts: undefined })
    expect(out.watts).toBe(20)
  })

  it("derives amps from volts and watts", () => {
    const out = reconcileVariant({ volts: 10, watts: 50, amps: undefined })
    expect(out.amps).toBe(5)
  })

  it("does not infer when volts missing", () => {
    const out = reconcileVariant({ volts: undefined, amps: 2, watts: undefined })
    expect(out.watts).toBeUndefined()
    expect(out.amps).toBe(2)
  })
})
