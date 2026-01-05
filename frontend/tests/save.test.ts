import { describe, it, expect, vi, beforeEach } from "vitest"
import { saveApplianceAndRelated } from "@/services/appliances"

const apiBase = "http://localhost:9999"

const sampleAppliance = {
  voltage: { volts: 230, isAC: true },
  appliance: { model: "Toaster", dailyHours: 2 },
  reading: { watts: 800, amps: 3.48, wattHoursPerDay: undefined, surgeFactor: undefined, powerFactor: 0.95 },
}

describe("saveApplianceAndRelated", () => {
  const origFetch = global.fetch
  beforeEach(() => {
    vi.restoreAllMocks()
  })

  it("posts single payload and updates list", async () => {
    const fetchMock = vi.fn()
      // save response
      .mockResolvedValueOnce(new Response(JSON.stringify({ reading: { avId: "123" } }), { status: 200 }))
      // scanned image (no-op)
      .mockResolvedValueOnce(new Response(null, { status: 200 }))
  ;(global as any).fetch = fetchMock

    const added: any[] = []
    const res = await saveApplianceAndRelated({
      appliance: sampleAppliance as any,
      variants: undefined,
      selectedImageFile: undefined,
      addEntry: (e) => { added.push(e) },
      apiBase,
    })

    expect(res.ok).toBe(true)
    expect(fetchMock).toHaveBeenCalledWith(
      `${apiBase}/api/v1/appliances/savedata`,
      expect.objectContaining({ method: "POST" })
    )
  expect(added.length).toBe(1)
  expect(added[0].model).toBe("Toaster")
    // clean up
  ;(global as any).fetch = origFetch
  })

  it("handles batch variants and creates multiple entries", async () => {
    const fetchMock = vi.fn()
      // save response: array with avId per variant
      .mockResolvedValueOnce(new Response(JSON.stringify([
        { reading: { avId: "a1" } },
        { reading: { avId: "a2" } },
      ]), { status: 200 }))
      // scanned image calls (2)
      .mockResolvedValueOnce(new Response(null, { status: 200 }))
      .mockResolvedValueOnce(new Response(null, { status: 200 }))
  ;(global as any).fetch = fetchMock

    const variants = [
      { volts: 12, amps: 2, watts: undefined },
      { volts: 24, watts: 120, amps: undefined },
    ]
    const added: any[] = []
    const res = await saveApplianceAndRelated({
      appliance: sampleAppliance as any,
      variants: variants as any,
      selectedImageFile: undefined,
      addEntry: (e) => { added.push(e) },
      apiBase,
    })

    expect(res.ok).toBe(true)
    // ensure both variants yielded entries
    expect(added.length).toBe(2)
    // clean up
  ;(global as any).fetch = origFetch
  })

  it("returns error when save fails", async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(new Response("boom", { status: 500 }))
  ;(global as any).fetch = fetchMock

    const res = await saveApplianceAndRelated({
      appliance: sampleAppliance as any,
      variants: undefined,
      selectedImageFile: undefined,
      addEntry: () => {},
      apiBase,
    })

    expect(res.ok).toBe(false)
    expect((res as any).error).toContain("Failed to save appliance (500)")
  ;(global as any).fetch = origFetch
  })
})
