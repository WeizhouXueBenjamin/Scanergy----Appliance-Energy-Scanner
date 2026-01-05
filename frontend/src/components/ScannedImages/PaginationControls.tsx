// Pagination controls for the scanned images admin table.
import { Box, Button, Text } from "@chakra-ui/react"

export function PaginationControls({
  currentPage,
  totalPages,
  onPrev,
  onNext,
}: {
  currentPage: number
  totalPages: number
  onPrev: () => void
  onNext: () => void
}) {
  return (
    <Box display="flex" justifyContent="center" alignItems="center" mt={4} mb={8}>
      <Button size="sm" onClick={onPrev} disabled={currentPage === 1} mr={2}>
        Previous
      </Button>
      <Text mx={2}>Page {currentPage} of {totalPages}</Text>
      <Button size="sm" onClick={onNext} disabled={currentPage === totalPages} ml={2}>
        Next
      </Button>
    </Box>
  )
}
