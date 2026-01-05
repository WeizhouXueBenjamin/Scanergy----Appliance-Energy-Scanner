// Popover component exposing filters for the appliance list.
import { Box, Button, Flex, Input, Popover, Text } from "@chakra-ui/react"
import type { FiltersPopoverProps } from "@/types/misc"

export default function FiltersPopover(props: FiltersPopoverProps) {
  const {
    filterType, setFilterType,
    filterVoltageMin, filterVoltageMax, setFilterVoltageMin, setFilterVoltageMax,
    filterPowerMin, filterPowerMax, setFilterPowerMin, setFilterPowerMax,
    filterWhMin, filterWhMax, setFilterWhMin, setFilterWhMax,
    resetFilters,
  } = props

  const label = (() => {
    const none = filterType === "None"
    const noVolts = filterVoltageMin === null && filterVoltageMax === null
    const noPower = filterPowerMin === null && filterPowerMax === null
    const noWh = filterWhMin === null && filterWhMax === null
    if (none && noVolts && noPower && noWh) return "Filters"
    return `${none ? "AC/DC" : filterType} | ${filterVoltageMin ?? ""} - ${filterVoltageMax ?? ""} V | ${filterPowerMin ?? ""} - ${filterPowerMax ?? ""} W | ${filterWhMin ?? ""} - ${filterWhMax ?? ""} Wh`
  })()

  return (
    <Popover.Root>
      <Popover.Trigger asChild>
        <Button size={{ base: "xs", md: "sm" }} variant="solid">
          <Flex align="center" gap={1}>
            <Text>{label}</Text>
          </Flex>
        </Button>
      </Popover.Trigger>

      <Popover.Positioner>
        <Popover.Content
          style={{ width: "auto", maxWidth: "90vw", minWidth: "250px", padding: "1rem" }}
        >
          <Popover.CloseTrigger asChild>
            <Button size="sm" variant="ghost" position="absolute" top={2} right={2}>✕</Button>
          </Popover.CloseTrigger>

          <Box p={3} minW="250px">
            {/* Type */}
            <Flex gap={2} mb={2} p={{ base: 2, sm: 0 }} direction={{ base: "column", sm: "row" }}>
              <Button size="sm" variant={filterType === "None" ? "solid" : "outline"} onClick={() => setFilterType("None")}>AC/DC</Button>
              <Button size="sm" variant={filterType === "AC" ? "solid" : "outline"} onClick={() => setFilterType("AC")}>AC</Button>
              <Button size="sm" variant={filterType === "DC" ? "solid" : "outline"} onClick={() => setFilterType("DC")}>DC</Button>
            </Flex>

            {/* Power */}
            <Box mb={2}>
              <Text fontSize="sm" mb={1}>Power (W)</Text>
              <Input placeholder="Min Power" type="number" min={0} value={filterPowerMin ?? ""} onChange={(e) => setFilterPowerMin(e.target.value ? Math.max(0, Number(e.target.value)) : null)} mb={1} />
              <Input placeholder="Max Power" type="number" min={0} value={filterPowerMax ?? ""} onChange={(e) => setFilterPowerMax(e.target.value ? Math.max(0, Number(e.target.value)) : null)} />
            </Box>

            {/* Voltage */}
            <Box mb={2}>
              <Text fontSize="sm" mb={1}>Voltage (V)</Text>
              <Input placeholder="Min Voltage" type="number" min={0} value={filterVoltageMin ?? ""} onChange={(e) => setFilterVoltageMin(e.target.value ? Math.max(0, Number(e.target.value)) : null)} mb={1} />
              <Input placeholder="Max Voltage" type="number" min={0} value={filterVoltageMax ?? ""} onChange={(e) => setFilterVoltageMax(e.target.value ? Math.max(0, Number(e.target.value)) : null)} />
            </Box>

            {/* Daily Wh */}
            <Box mb={2}>
              <Text fontSize="sm" mb={1}>Daily Wh</Text>
              <Input placeholder="Min Daily Wh" type="number" min={0} value={filterWhMin ?? ""} onChange={(e) => setFilterWhMin(e.target.value ? Math.max(0, Number(e.target.value)) : null)} mb={1} />
              <Input placeholder="Max Daily Wh" type="number" min={0} value={filterWhMax ?? ""} onChange={(e) => setFilterWhMax(e.target.value ? Math.max(0, Number(e.target.value)) : null)} />
            </Box>

            <Button size="sm" variant="outline" colorPalette="red" width="100%" onClick={resetFilters}>Reset Filters</Button>
          </Box>
        </Popover.Content>
      </Popover.Positioner>
    </Popover.Root>
  )
}
