// Appliance list grid view grouped by appliance or category.
import { Badge, Box, Button, Card, Flex, SimpleGrid, Text } from "@chakra-ui/react"
import type { ApplianceEntry } from "@/types/appliance"
import { formatGroupLabel, subtotalWh } from "./helpers"

export default function GroupedGrid({ grouped, removeEntry, totalDailyWh }: {
  grouped: { map: Map<string, ApplianceEntry[]>; orderedKeys: string[] }
  removeEntry: (id: string) => void
  totalDailyWh: number
}) {
  return (
    <SimpleGrid columns={{ base: 1, lg: 2 }} gap={4}>
      {grouped.orderedKeys.map((key) => {
        const list = grouped.map.get(key) || []
        const subtotal = subtotalWh(list)
        return (
          <Card.Root key={`group-card-${key}`} variant="outline" borderRadius="lg" border="1px solid black">
            <Card.Header>
              <Flex align="center" justify="space-between">
                <Flex align="center" gap={3}>
                  <Badge colorPalette="purple" variant="surface">Saved at</Badge>
                  <Text fontWeight="bold" fontSize="lg">{formatGroupLabel(key)}</Text>
                </Flex>
                <Text fontWeight="bold">Subtotal: {subtotal.toFixed(2)} Wh/day</Text>
              </Flex>
            </Card.Header>
            <Card.Body>
              <SimpleGrid columns={{ base: 1, md: 2 }} gap={4}>
                {list.map((e) => (
                  <Card.Root key={e.id} variant="subtle" borderRadius="md">
                    <Card.Header fontWeight="bold" fontSize="md">{e.model}</Card.Header>
                    <Card.Body>
                      <SimpleGrid columns={{ base: 2, md: 4 }} gap={3}>
                        <Box><Text color="gray.600" fontSize="sm">Power</Text><Text fontWeight="medium">{e.watts} W</Text></Box>
                        <Box><Text color="gray.600" fontSize="sm">Voltage</Text><Text fontWeight="medium">{e.volts} V</Text></Box>
                        <Box><Text color="gray.600" fontSize="sm">Current</Text><Text fontWeight="medium">{e.amps?.toFixed(2)} A</Text></Box>
                        <Box><Text color="gray.600" fontSize="sm">Type</Text><Text fontWeight="medium">{e.isAC ? "AC" : "DC"}</Text></Box>
                        <Box><Text color="gray.600" fontSize="sm">Daily Hours</Text><Text fontWeight="medium">{e.dailyHours}</Text></Box>
                        <Box><Text color="gray.600" fontSize="sm">Surge</Text><Text fontWeight="medium">{e.surgeFactor}</Text></Box>
                        <Box><Text color="gray.600" fontSize="sm">Power Factor</Text><Text fontWeight="medium">{e.powerFactor}</Text></Box>
                        <Box><Text color="gray.600" fontSize="sm">Daily Wh</Text><Text fontWeight="medium">{e.dailyConsumption.toFixed(2)}</Text></Box>
                      </SimpleGrid>
                      <Flex justify="flex-end" mt={3}>
                        <Button size="xs" variant="outline" colorPalette="red" onClick={() => removeEntry(e.id)}>Remove</Button>
                      </Flex>
                    </Card.Body>
                  </Card.Root>
                ))}
              </SimpleGrid>
            </Card.Body>
          </Card.Root>
        )
      })}
      <Card.Root variant="subtle" borderRadius="lg" bg="white">
        <Card.Body>
          <Flex justify="space-between" align="center">
            <Text fontWeight="bold">Total Daily Wh</Text>
            <Text fontWeight="bold">{totalDailyWh.toFixed(2)}</Text>
          </Flex>
        </Card.Body>
      </Card.Root>
    </SimpleGrid>
  )
}
