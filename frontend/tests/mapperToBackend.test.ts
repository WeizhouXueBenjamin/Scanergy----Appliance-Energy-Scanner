import { describe, it, expect } from 'vitest'
import { mapEditedFieldsToBackend } from '@/components/ScannedImages/mapperToBackend'

// Partial `ScannedImageRow` shape used for the tests

describe('mapEditedFieldsToBackend', () => {
  it('maps edited fields to backend keys and respects partial updates', () => {
    const edited = {
      model: 'New Model',
      volts: 220,
      isAC: false,
      notes: 'updated',
    }

    const payload = mapEditedFieldsToBackend(edited as any)
    expect(payload).toEqual({
      appliance_model: 'New Model',
      voltage: 220,
      voltage_type: 'DC',
      notes: 'updated',
    })
  })

  it('maps numeric fields correctly when present', () => {
    const edited = {
      amps: 1.2,
      watts: 300,
      surgeFactor: 2.5,
      powerFactor: 0.85,
      dailyHours: 1.5,
      dailyConsumption: 450,
    }
    const payload = mapEditedFieldsToBackend(edited as any)
    expect(payload).toEqual({
      current: 1.2,
      wattage: 300,
      surge: 2.5,
      power_factor: 0.85,
      hours_per_day: 1.5,
      watt_hours_per_day: 450,
    })
  })
})
