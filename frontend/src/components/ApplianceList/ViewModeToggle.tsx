// Toggle between table and grid views for the appliance list.
import { IconButton } from "@chakra-ui/react"
import { LayoutGrid, List } from "lucide-react"

export default function ViewModeToggle({ viewMode, setViewMode }: { viewMode: "table" | "grid"; setViewMode: (v: "table" | "grid") => void }) {
  return (
    <>
      <IconButton aria-label="Table view" variant={viewMode === "table" ? "solid" : "outline"} size={{ base: "xs", md: "sm" }} onClick={() => setViewMode("table")}>
        <List size={16} />
      </IconButton>
      <IconButton aria-label="Grid view" variant={viewMode === "grid" ? "solid" : "outline"} size={{ base: "xs", md: "sm" }} onClick={() => setViewMode("grid")}>
        <LayoutGrid size={16} />
      </IconButton>
    </>
  )
}
