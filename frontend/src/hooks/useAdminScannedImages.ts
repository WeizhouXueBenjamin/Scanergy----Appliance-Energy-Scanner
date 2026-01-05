// Hook for admin workflows around listing and managing scanned images.
import { useEffect, useMemo, useState } from "react"
import useCustomToast from "@/hooks/useCustomToast"
import { useScannedImagesData } from "@/components/ScannedImages/useScannedImagesData"
import { useRowSelection } from "@/components/ScannedImages/useRowSelection"
import { sortRows } from "@/components/ScannedImages/sorting"
import { groupRowsForPage, ROWS_PER_PAGE } from "@/components/ScannedImages/helper"
import { mapEditedFieldsToBackend } from "@/components/ScannedImages/mapperToBackend"
import { updateScannedImage, deleteScannedImage } from "@/services/scannedImages"
import type { ScannedImageRow as ScannedImageRowType } from "@/types/appliance"

export type ScannedImageRow = ScannedImageRowType

export function useAdminScannedImages(apiBase: string, isEnabled: boolean) {
  const { showErrorToast, showSuccessToast, showInformationToast } = useCustomToast()

  // Data
  const { rows, setRows, error } = useScannedImagesData(apiBase, isEnabled)

  // Local state
  const [sortColumn, setSortColumn] = useState<string | null>(null)
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc")
  const [searchTerm, setSearchTerm] = useState("")
  const [editingRow, setEditingRow] = useState<{ [id: string]: Partial<ScannedImageRow> }>({})
  const [currentPage, setCurrentPage] = useState(1)
  const { selectedIds, selectedCount, clearSelection, toggleSelect, toggleSelectPage, removeFromSelection, getPageSelectionState } = useRowSelection<ScannedImageRow>()
  const [bulkDeleting, setBulkDeleting] = useState(false)

  // Effects
  useEffect(() => { if (error) showInformationToast("Failed to fetch from backend.") }, [error])
  useEffect(() => { setCurrentPage(1) }, [searchTerm])

  // Derived collections
  const getSortedRows = (rows: ScannedImageRow[]) => sortRows(rows, (sortColumn as keyof ScannedImageRow) ?? null, sortDirection)

  const filteredRows = useMemo(() => rows.filter(row =>
    (row.model || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
    row.sku.toLowerCase().includes(searchTerm.toLowerCase())
  ), [rows, searchTerm])

  const totalPages = Math.max(1, Math.ceil(filteredRows.length / ROWS_PER_PAGE))
  const sortedRows = useMemo(() => getSortedRows(filteredRows), [filteredRows, sortColumn, sortDirection])
  const paginatedRows = useMemo(() => sortedRows.slice((currentPage - 1) * ROWS_PER_PAGE, currentPage * ROWS_PER_PAGE), [sortedRows, currentPage])
  const pageSelectionState = useMemo(() => getPageSelectionState(paginatedRows), [paginatedRows, selectedIds, getPageSelectionState])

  const groupedPage = useMemo(() => groupRowsForPage(paginatedRows), [paginatedRows])

  const csvData = useMemo(() => rows.map(({ imageUrl, isAC, ...rest }) => ({ ...rest, acLabel: isAC ? "AC" : "DC" })), [rows])

  // Handlers
  const handleFieldChange = (id: string, field: keyof ScannedImageRow, value: any) => {
    setEditingRow(prev => ({ ...prev, [id]: { ...prev[id], [field]: value } }))
  }

  const handleSaveRow = async (id: string) => {
    try {
      const edited = editingRow[id] || {}
      const payload = mapEditedFieldsToBackend(edited as any)
      const res = await updateScannedImage(id, payload, apiBase)
      if (res.ok) {
        setRows(rows.map(row => (row.id !== id ? row : { ...row, ...edited })))
        showSuccessToast("Saved!")
        setEditingRow(prev => ({ ...prev, [id]: {} }))
      } else {
        showErrorToast("Failed to save.")
      }
    } catch {
      showErrorToast("Failed to connect to backend.")
    }
  }

  const handleDeleteRow = async (id: string) => {
    const confirmed = window.confirm("Delete this scanned record? This cannot be undone.")
    if (!confirmed) return
    try {
      const res = await deleteScannedImage(id, apiBase)
      if (res.status === 204) {
        setRows(rows.filter(r => r.id !== id))
        showSuccessToast("Deleted.")
      } else {
        showErrorToast("Failed to delete.")
      }
    } catch {
      showErrorToast("Failed to connect to backend.")
    }
  }

  const handleBulkDelete = async () => {
    if (selectedIds.size === 0) return
    const confirmed = window.confirm(`Delete ${selectedIds.size} selected item(s)? This cannot be undone.`)
    if (!confirmed) return
    setBulkDeleting(true)
    try {
      const ids = Array.from(selectedIds)
      const results = await Promise.allSettled(ids.map(id => deleteScannedImage(id, apiBase)))
      const okIds: string[] = []
      results.forEach((res, idx) => {
        if (res.status === "fulfilled" && (res.value as Response).status === 204) okIds.push(ids[idx])
      })
      if (okIds.length) setRows(prev => prev.filter(r => !okIds.includes(r.id)))
      removeFromSelection(okIds)
      if (okIds.length === ids.length) showSuccessToast(`Deleted ${okIds.length} item(s).`)
      else if (okIds.length > 0) showInformationToast(`Deleted ${okIds.length} of ${ids.length} item(s). Some deletions failed.`)
      else showErrorToast("Failed to delete selected items.")
    } catch {
      showErrorToast("Failed to connect to backend.")
    } finally {
      setBulkDeleting(false)
    }
  }

  return {
    // data
    rows,
    setRows,

    // table & filters
    sortColumn,
    setSortColumn,
    sortDirection,
    setSortDirection,
    searchTerm,
    setSearchTerm,

    // paging
    currentPage,
    setCurrentPage,
    totalPages,
    paginatedRows,
    groupedPage,
    pageSelectionState,

    // selection
    selectedIds,
    selectedCount,
    clearSelection,
    toggleSelect,
    toggleSelectPage,
    removeFromSelection,

    // editing
    editingRow,
    handleFieldChange,
    handleSaveRow,
    handleDeleteRow,
    handleBulkDelete,
    bulkDeleting,

    // export
    csvData,
  }
}
