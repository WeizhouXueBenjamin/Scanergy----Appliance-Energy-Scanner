// Toolbar for bulk actions on selected scanned images.
import { Box, Button, Input } from "@chakra-ui/react"
import { CSVLink } from "react-csv"
import { MdSearch } from "react-icons/md"
import React from "react"

type Props = {
  searchTerm: string
  setSearchTerm: (v: string) => void
  selectedCount: number
  bulkDeleting: boolean
  onBulkDelete: () => void
  onClearSelection: () => void
  csvHeaders: { label: string; key: string }[]
  csvData: any[]
}

export const SelectionToolbar: React.FC<Props> = ({
  searchTerm,
  setSearchTerm,
  selectedCount,
  bulkDeleting,
  onBulkDelete,
  onClearSelection,
  csvHeaders,
  csvData,
}) => {
  return (
    <Box display="flex" alignItems="center" justifyContent="space-between" mt={4} mb={2}>
      <Box display="flex" alignItems="center">
        <Input
          placeholder="Search by model or SKU"
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
          width="400px"
          size="md"
        />
        <Box ml={2} color="gray.500">
          <MdSearch size={28} />
        </Box>
      </Box>
      <Box display="flex" alignItems="center" gap={3}>
        <Button
          size="sm"
          colorScheme="red"
          variant="solid"
          onClick={onBulkDelete}
          disabled={selectedCount === 0 || bulkDeleting}
          loading={bulkDeleting}
          title={selectedCount ? `${selectedCount} selected` : "No items selected"}
        >
          Delete Selected{selectedCount ? ` (${selectedCount})` : ""}
        </Button>
        <Button size="sm" variant="outline" onClick={onClearSelection} disabled={selectedCount === 0}>
          Clear Selection
        </Button>
        <CSVLink
          data={csvData || []}
          headers={csvHeaders || []}
          filename="scanned-appliances.csv"
          target="_blank"
          style={{ textDecoration: "none" }}
        >
          <Button size="sm" colorScheme="teal" disabled={!csvData || csvData.length === 0}>
            Export to CSV
          </Button>
        </CSVLink>
      </Box>
    </Box>
  )
}
