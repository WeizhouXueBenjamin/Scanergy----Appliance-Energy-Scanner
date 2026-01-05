// Helpers for row selection logic in the scanned images table.
import { useCallback, useMemo, useState } from "react"

type RowWithId = { id: string }

export function useRowSelection<T extends RowWithId>() {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())

  const selectedCount = useMemo(() => selectedIds.size, [selectedIds])

  const clearSelection = useCallback(() => setSelectedIds(new Set()), [])

  const toggleSelect = useCallback((id: string, checked?: boolean) => {
    setSelectedIds(prev => {
      const next = new Set(prev)
      if (checked === undefined) {
        if (next.has(id)) next.delete(id)
        else next.add(id)
      } else {
        if (checked) next.add(id)
        else next.delete(id)
      }
      return next
    })
  }, [])

  const toggleSelectPage = useCallback((rowsOnPage: T[], checked: boolean) => {
    setSelectedIds(prev => {
      const next = new Set(prev)
      if (checked) rowsOnPage.forEach(r => next.add(r.id))
      else rowsOnPage.forEach(r => next.delete(r.id))
      return next
    })
  }, [])

  const removeFromSelection = useCallback((ids: string[]) => {
    setSelectedIds(prev => {
      const next = new Set(prev)
      ids.forEach(id => next.delete(id))
      return next
    })
  }, [])

  const getPageSelectionState = useCallback((rowsOnPage: T[]) => {
    const total = rowsOnPage.length
    if (total === 0) return { all: false, some: false }
    const selected = rowsOnPage.filter(r => selectedIds.has(r.id)).length
    const all = selected === total
    const some = selected > 0 && !all
    return { all, some }
  }, [selectedIds])

  return {
    selectedIds,
    selectedCount,
    clearSelection,
    toggleSelect,
    toggleSelectPage,
    removeFromSelection,
    getPageSelectionState,
  }
}
