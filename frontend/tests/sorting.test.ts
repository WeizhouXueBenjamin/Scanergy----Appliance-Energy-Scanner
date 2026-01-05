import { describe, it, expect } from 'vitest'
import { sortRows } from '@/components/ScannedImages/sorting'
import type { ScannedImageRow } from '@/types/appliance'

const base = (): ScannedImageRow[] => ([
  { id: '1', imageUrl: '', model: 'Zeta Fan', sku: 'Z-1', brand: 'BrandZ', volts: 240, amps: 1.2, watts: 288, surgeFactor: 2, powerFactor: 0.9, isAC: true, dailyHours: 2, dailyConsumption: 576, notes: '' },
  { id: '2', imageUrl: '', model: 'Alpha Toaster', sku: 'A-1', brand: 'BrandA', volts: 120, amps: 5, watts: 600, surgeFactor: 3, powerFactor: 0.8, isAC: false, dailyHours: 1, dailyConsumption: 600, notes: '' },
  { id: '3', imageUrl: '', model: 'Beta Heater', sku: 'B-1', brand: 'BrandB', volts: 230, amps: 10, watts: 2300, surgeFactor: 1.5, powerFactor: 0.95, isAC: true, dailyHours: 0.5, dailyConsumption: 1150, notes: '' },
])

describe('sortRows', () => {
  it('sorts by string column asc/desc', () => {
    const rows = base()
  const asc = sortRows(rows, 'model', 'asc').map(r => r.model)
    expect(asc).toEqual(['Alpha Toaster', 'Beta Heater', 'Zeta Fan'])

  const desc = sortRows(rows, 'model', 'desc').map(r => r.model)
    expect(desc).toEqual(['Zeta Fan', 'Beta Heater', 'Alpha Toaster'])
  })

  it('sorts by number column asc/desc', () => {
    const rows = base()
    const asc = sortRows(rows, 'watts', 'asc').map(r => r.watts)
    expect(asc).toEqual([288, 600, 2300])

    const desc = sortRows(rows, 'watts', 'desc').map(r => r.watts)
    expect(desc).toEqual([2300, 600, 288])
  })

  it('sorts AC first on asc when isAC, DC first on desc', () => {
    const rows = base()
    const asc = sortRows(rows, 'isAC', 'asc').map(r => r.isAC)
    // true (AC) should come before false (DC) in asc
    expect(asc).toEqual([true, true, false])

    const desc = sortRows(rows, 'isAC', 'desc').map(r => r.isAC)
    // false (DC) should come before true (AC) in desc
    expect(desc).toEqual([false, true, true])
  })

  it('returns same array when no sort column', () => {
    const rows = base()
    const out = sortRows(rows, null, 'asc')
    expect(out).toEqual(rows)
  })
})
