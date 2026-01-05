// React context for appliance list state: filters, sorting, view mode, and data.
import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from "react"
import { toNumber as num, genId } from "@/utils/misc"
import { deriveIsACByVoltage } from "@/utils/power"
import type { ApplianceEntry } from "@/types/appliance"
import type { ApplianceListContextType } from "@/types/appliance-list-context"

const ApplianceListContext = createContext<ApplianceListContextType | undefined>(undefined)

export const useApplianceList = () => {
  const ctx = useContext(ApplianceListContext)
  if (!ctx) throw new Error("useApplianceList must be used within ApplianceListProvider")
  return ctx
}

export const ApplianceListProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const normalizeStored = useCallback((e: any): ApplianceEntry | null => {
    if (!e) return null
    const id = typeof e.id === 'string' ? e.id : String(e.id ?? genId())
  const model = typeof e.model === 'string' ? e.model : `Appliance-${Date.now()}`
    const watts = num(e.watts) ?? 0
    const dailyHours = num(e.dailyHours)
  const volts = num(e.volts) ?? 0
    const powerFactor = num(e.powerFactor)
    const surgeFactor = num(e.surgeFactor)
    const amps = num(e.amps)
  const storedWh = num(e.wattHours)
  const storedWhPerDay = num(e.wattHoursPerDay) // legacy key in stored data
  const storedDailyConsumption = num(e.dailyConsumption)
  const computedWh = storedWh ?? storedDailyConsumption ?? storedWhPerDay ?? (watts > 0 && dailyHours != null ? watts * dailyHours : 0)
    return {
      id,
      model,
      groupId: e.groupId,
      watts,
      dailyConsumption: storedDailyConsumption ?? storedWhPerDay ?? computedWh,
      volts,
      amps,
      isAC: e.isAC ?? deriveIsACByVoltage(volts) ?? true,
      dailyHours,
      surgeFactor,
      powerFactor,
    }
  }, [])

  // Hydrate from localStorage (purely client-side, no DB)
  const [entries, setEntries] = useState<ApplianceEntry[]>(() => {
    try {
      const raw = typeof window !== 'undefined' ? localStorage.getItem('appliance_entries') : null
      if (!raw) return []
      const parsed = JSON.parse(raw)
      if (!Array.isArray(parsed)) return []
      return parsed
        .map((e: any) => normalizeStored(e))
        .filter((e: ApplianceEntry | null): e is ApplianceEntry => !!e)
    } catch (_) {
      return []
    }
  })

  const addEntry = useCallback((appliance: Omit<ApplianceEntry, "id">) => {
    const model = (appliance.model?.trim() || `Appliance-${Date.now()}`)
    const inferredIsAC = appliance.isAC ?? deriveIsACByVoltage(appliance.volts) ?? true
    setEntries(prev => [
      ...prev,
      { ...appliance, model, groupId: appliance.groupId, isAC: inferredIsAC, id: genId() },
    ])
  }, [])

  const removeEntry = useCallback((id: string) => setEntries(prev => prev.filter(e => e.id !== id)), [])
  const clearAll = useCallback(() => setEntries([]), [])

  // Persist to localStorage whenever entries change
  useEffect(() => {
    try {
      localStorage.setItem('appliance_entries', JSON.stringify(entries))
    } catch (_) {
    }
  }, [entries])

  const value = useMemo(() => ({ entries, addEntry, removeEntry, clearAll }), [entries, addEntry, removeEntry, clearAll])
  return (
    <ApplianceListContext.Provider value={value}>
      {children}
    </ApplianceListContext.Provider>
  )
}