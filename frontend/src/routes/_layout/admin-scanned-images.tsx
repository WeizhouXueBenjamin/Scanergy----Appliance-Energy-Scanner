// Admin route for reviewing and managing scanned images and OCR results.
import { createFileRoute, useNavigate } from "@tanstack/react-router"
import { useEffect, Fragment } from "react"
import { Box, Container, Heading, Table } from "@chakra-ui/react"
import { Checkbox } from "@/components/ui/checkbox"
import useAuth from "@/hooks/useAuth"
import { PaginationControls } from "@/components/ScannedImages/PaginationControls"
import { scannedImagesColumns, scannedImagesCsvHeaders } from "@/components/ScannedImages/constants"
import { SelectionToolbar } from "@/components/ScannedImages/SelectionToolbar"
import { ScannedImageRowItem } from "@/components/ScannedImages/ScannedImageRowItem"
import { previewDialog } from "@/components/ScannedImages/PreviewOverlay"
import { API_BASE } from "@/utils/api"
import { useAdminScannedImages } from "@/hooks/useAdminScannedImages"

function AdminScannedImagesRoute() {
  const { user, isLoading } = useAuth()
  const navigate = useNavigate()
  const apiBase = API_BASE
  const {
    // table & filters
    sortColumn,
    setSortColumn,
    setSortDirection,
    searchTerm,
    setSearchTerm,

    // paging
    currentPage,
    setCurrentPage,
    totalPages,
    groupedPage,
    pageSelectionState,

    // selection
    selectedIds,
    selectedCount,
    clearSelection,
    toggleSelect,
    toggleSelectPage,

    // editing
    editingRow,
    handleFieldChange,
    handleSaveRow,
    handleDeleteRow,
    handleBulkDelete,
    bulkDeleting,

    // export
    csvData,
  } = useAdminScannedImages(apiBase, !!user && !!user.is_superuser)

  useEffect(() => {
    if (!isLoading && (!user || !user.is_superuser)) navigate({ to: "/" })
  }, [user, isLoading, navigate])
  const { all: pageAllSelected, some: pageSomeSelected } = pageSelectionState

  if (isLoading || !user) return <div>Loading...</div>
  if (!user.is_superuser) return <div>Access denied. Admins only.</div>

  return (
    <Box w="100%" px={4} overflowX="auto">
      <Container maxW="container.xl" p={6} bg="white" borderRadius="lg" boxShadow="sm" border="1px solid" borderColor="gray.200" my={4} overflowX="auto">
        <Heading size="lg" mb={4}>Admin: Scanned Images</Heading>
        <SelectionToolbar
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          selectedCount={selectedCount}
          bulkDeleting={bulkDeleting}
          onBulkDelete={handleBulkDelete}
          onClearSelection={clearSelection}
          csvHeaders={scannedImagesCsvHeaders}
          csvData={csvData}
        />
        <Heading size="md" mb={4}>Scanned Appliances Database</Heading>
        <Table.Root variant="outline" colorScheme="gray" w="100%">
          <Table.Caption fontWeight="medium" fontSize="sm" py={7}>Table of all scanned appliances</Table.Caption>
          <Table.Header>
            <Table.Row bg="gray.50">
              <Table.ColumnHeader fontWeight="semibold" fontSize="sm" py={3} px={2} textAlign="center">
                <Checkbox checked={pageAllSelected ? true : (pageSomeSelected ? "indeterminate" : false)} onCheckedChange={({ checked }) => toggleSelectPage(groupedPage.flatMap(g => g.rows), Boolean(checked))} aria-label="Select all on page" />
              </Table.ColumnHeader>
              {scannedImagesColumns.map(col => (
                <Table.ColumnHeader
                  key={col.key}
                  fontWeight="semibold"
                  fontSize="sm"
                  py={3}
                  px={2}
                  textAlign="center"
                  cursor={col.sortable ? "pointer" : "default"}
                  onClick={() => {
                    if (!col.sortable) return
                    if (sortColumn === col.key) setSortDirection(d => d === "asc" ? "desc" : "asc")
                    else { setSortColumn(col.key); setSortDirection("asc") }
                  }}
                >
                  {col.label}
                </Table.ColumnHeader>
              ))}
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {groupedPage.map((g) => (
              <Fragment key={`grp-${g.label}`}>
                <Table.Row bg="gray.100">
                  <Table.Cell textAlign="center">
                    {(() => {
                      const all = g.rows.every(r => selectedIds.has(r.id))
                      const some = !all && g.rows.some(r => selectedIds.has(r.id))
                      return (
                        <Checkbox checked={all ? true : (some ? "indeterminate" : false)} onCheckedChange={({ checked }) => toggleSelectPage(g.rows, Boolean(checked))} aria-label={`Select group ${g.label}`} />
                      )
                    })()}
                  </Table.Cell>
                  <Table.Cell colSpan={scannedImagesColumns.length}>Scanned at: {g.label}</Table.Cell>
                </Table.Row>
                {g.rows.map((row) => (
                  <ScannedImageRowItem
                    key={row.id}
                    row={row}
                    apiBase={apiBase}
                    checked={selectedIds.has(row.id)}
                    onToggle={(checked) => toggleSelect(row.id, checked)}
                    onPreview={(imgSrc) => previewDialog.open("preview", { imgSrc })}
                    editing={editingRow[row.id]}
                    onFieldChange={(field, value) => handleFieldChange(row.id, field as any, value)}
                    onUpdate={() => handleSaveRow(row.id)}
                    onDelete={() => handleDeleteRow(row.id)}
                  />
                ))}
              </Fragment>
            ))}
          </Table.Body>
        </Table.Root>
      </Container>
      <PaginationControls currentPage={currentPage} totalPages={totalPages} onPrev={() => setCurrentPage(p => Math.max(p - 1, 1))} onNext={() => setCurrentPage(p => Math.min(p + 1, totalPages))} />
      {previewDialog.Viewport && <previewDialog.Viewport />}
    </Box>
  )
}

export const Route = createFileRoute("/_layout/admin-scanned-images")({
  component: AdminScannedImagesRoute,
})