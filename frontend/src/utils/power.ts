// Power and energy calculation helpers (watts, amps, watt-hours, etc.).
export const effectivePf = (isACVariant?: boolean, pfGlobal?: number): number | undefined =>
  isACVariant && pfGlobal !== undefined ? pfGlobal : undefined

export const wattsFrom = (
  watts?: number,
  amps?: number,
  volts?: number,
  pf?: number
): number | undefined => {
  if (watts !== undefined) return watts
  if (amps !== undefined && volts && volts > 0) return pf ? amps * volts * pf : amps * volts
  return undefined
}

export const ampsFrom = (
  amps?: number,
  watts?: number,
  volts?: number,
  pf?: number
): number | undefined => {
  if (amps !== undefined) return amps
  if (watts !== undefined && volts && volts > 0) return pf ? watts / (volts * pf) : watts / volts
  return undefined
}

// Heuristic AC/DC inference based on voltage range
export const deriveIsACByVoltage = (volts?: number): boolean | undefined => {
  if (volts === undefined || !Number.isFinite(volts)) return undefined
  const vPos = Math.abs(volts)
  if (vPos >= 12 && vPos <= 24) return false
  if (vPos >= 120 && vPos <= 240) return true
  return undefined
}