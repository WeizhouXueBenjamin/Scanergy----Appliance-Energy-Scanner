// Appliance list table view grouped with expandable rows.
import { Badge, Box, Button, Flex, Table, Text } from "@chakra-ui/react"
import type { ApplianceEntry } from "@/types/appliance"
import { formatGroupLabel, subtotalWh } from "./helpers"

export default function GroupedTable({ grouped, removeEntry, totalDailyWh }: {
  grouped: { map: Map<string, ApplianceEntry[]>; orderedKeys: string[] }
  removeEntry: (id: string) => void
  totalDailyWh: number
}) {
  return (
    <Box overflowX="auto">
      <Table.Root size={{ base: "sm", md: "md" }} variant="line" minW="900px">
        <Table.Header>
          <Table.Row>
            <Table.ColumnHeader>Model</Table.ColumnHeader>
            <Table.ColumnHeader>Power (W)</Table.ColumnHeader>
            <Table.ColumnHeader>Voltage (V)</Table.ColumnHeader>
            <Table.ColumnHeader>Current (A)</Table.ColumnHeader>
            <Table.ColumnHeader>Type</Table.ColumnHeader>
            <Table.ColumnHeader>Daily Hours</Table.ColumnHeader>
            <Table.ColumnHeader>Surge Factor</Table.ColumnHeader>
            <Table.ColumnHeader>Power Factor</Table.ColumnHeader>
            <Table.ColumnHeader>Daily Wh</Table.ColumnHeader>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {grouped.orderedKeys.map((key) => {
            const list = grouped.map.get(key) || []
            const subtotal = subtotalWh(list)
            return (
              <>
                <Table.Row key={`group-${key}`} bg="gray.100">
                  <Table.Cell colSpan={10}>
                    <Flex align="center" justify="space-between">
                      <Flex align="center" gap={3}>
                        <Badge colorPalette="purple" variant="surface">Saved at</Badge>
                        <Text fontWeight="semibold">{formatGroupLabel(key)}</Text>
                      </Flex>
                      <Text fontWeight="semibold">Subtotal Daily Wh: {subtotal.toFixed(2)}</Text>
                    </Flex>
                  </Table.Cell>
                </Table.Row>
                {list.map((e, i) => (
                  <Table.Row key={e.id} bg={(i % 2 === 0) ? "white" : "gray.50"}>
                    <Table.Cell>{e.model}</Table.Cell>
                    <Table.Cell>{e.watts}</Table.Cell>
                    <Table.Cell>{e.volts}</Table.Cell>
                    <Table.Cell>{e.amps?.toFixed(2)}</Table.Cell>
                    <Table.Cell>{e.isAC ? "AC" : "DC"}</Table.Cell>
                    <Table.Cell>{e.dailyHours}</Table.Cell>
                    <Table.Cell>{e.surgeFactor}</Table.Cell>
                    <Table.Cell>{e.powerFactor}</Table.Cell>
                    <Table.Cell>{e.dailyConsumption.toFixed(2)}</Table.Cell>
                    <Table.Cell>
                      <Button size="xs" variant="outline" colorPalette="red" onClick={() => removeEntry(e.id)}>
                        Remove
                      </Button>
                    </Table.Cell>
                  </Table.Row>
                ))}
                <Table.Row key={`group-end-${key}`}><Table.Cell colSpan={10}></Table.Cell></Table.Row>
              </>
            )
          })}
          <Table.Row>
            <Table.Cell fontWeight="bold">Total Daily Wh</Table.Cell>
            <Table.Cell colSpan={7}></Table.Cell>
            <Table.Cell fontWeight="bold">{totalDailyWh.toFixed(2)}</Table.Cell>
            <Table.Cell></Table.Cell>
          </Table.Row>
        </Table.Body>
      </Table.Root>
    </Box>
  )
}
