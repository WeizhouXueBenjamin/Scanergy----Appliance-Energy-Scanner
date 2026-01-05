import { describe, it, expect } from 'vitest'
import { mapBackendToRow } from '@/components/ScannedImages/mapper'

describe('mapBackendToRow', () => {
  it('maps snake_case payload to UI row and AC/DC flag', () => {
    const backend = {
      id: 'abc',
      image_url: 'http://img',
      appliance_model: 'Model X',
      sku: 'SKU-1',
      brand: 'BrandX',
      voltage: 230,
      current: 2.5,
      wattage: 575,
      surge: 1.8,
      power_factor: 0.92,
      voltage_type: 'AC',
      hours_per_day: 3,
      watt_hours_per_day: 1725,
      notes: 'note here',
    }

    const row = mapBackendToRow(backend)

    expect(row).toEqual({
      id: 'abc',
      imageUrl: 'http://img',
      model: 'Model X',
      sku: 'SKU-1',
      brand: 'BrandX',
      volts: 230,
      amps: 2.5,
      watts: 575,
      surgeFactor: 1.8,
      powerFactor: 0.92,
      isAC: true,
      dailyHours: 3,
      dailyConsumption: 1725,
      notes: 'note here',
    })
  })

  it('treats non-AC values as DC (isAC=false)', () => {
    const row = mapBackendToRow({ id: '1', image_url: '', appliance_model: '', sku: '', brand: '', voltage: 0, current: 0, wattage: 0, surge: 0, power_factor: 1, voltage_type: 'dc', hours_per_day: 0, watt_hours_per_day: 0, notes: '' })
    expect(row.isAC).toBe(false)
  })
})
