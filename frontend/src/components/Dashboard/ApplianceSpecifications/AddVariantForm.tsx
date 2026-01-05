// Form to add a new appliance variant and its values.
import { Box, Wrap, WrapItem, HStack, Text, Input, Button } from "@chakra-ui/react"
import type { VariantLike } from "@/utils/variants"

export function AddVariantForm({
  newVariant,
  setNewVariant,
  onAdd,
}: {
  newVariant: VariantLike
  setNewVariant: (v: VariantLike) => void
  onAdd: () => void
}) {
  const valid = !!newVariant.volts && (!!newVariant.watts || !!newVariant.amps)
  return (
    <Box mt={4} p={3} borderWidth="1px" borderColor="gray.200" borderRadius="md" bg="white">
      <Text fontWeight="medium" mb={2}>Add another record</Text>
      <Wrap gap={3} alignItems="center">
        <WrapItem>
          <HStack>
            <Input
              type="number"
              min={0}
              value={newVariant.volts ?? ''}
              onChange={(e) => setNewVariant({ ...newVariant, volts: e.target.value === '' ? undefined : parseFloat(e.target.value) })}
              w={{ base: "80px", sm: "100px", md: "110px" }}
              size="sm"
              placeholder="Voltage"
              aria-label="Volts"
            />
            <Text>V</Text>
          </HStack>
        </WrapItem>
        <WrapItem>
          <HStack>
            <Input
              type="number"
              min={0}
              value={newVariant.amps ?? ''}
              onChange={(e) => setNewVariant({ ...newVariant, amps: e.target.value === '' ? undefined : parseFloat(e.target.value) })}
              w={{ base: "80px", sm: "100px", md: "110px" }}
              size="sm"
              placeholder="Amps"
              aria-label="Amps"
            />
            <Text>A</Text>
          </HStack>
        </WrapItem>
        <WrapItem>
          <HStack>
            <Input
              type="number"
              min={0}
              value={newVariant.watts ?? ''}
              onChange={(e) => setNewVariant({ ...newVariant, watts: e.target.value === '' ? undefined : parseFloat(e.target.value) })}
              w={{ base: "80px", sm: "100px", md: "110px" }}
              size="sm"
              placeholder="Watts"
              aria-label="Watts"
            />
            <Text>W</Text>
          </HStack>
        </WrapItem>
        <WrapItem>
          <HStack>
            <select
              value={newVariant.isAC ?? true ? "AC" : "DC"}
              onChange={(e) => setNewVariant({ ...newVariant, isAC: e.target.value === "AC" })}
              style={{ padding: "6px", borderRadius: "6px", border: "1px solid #E5E5E5", background: "white" }}
              aria-label="AC or DC"
            >
              <option value="AC">AC</option>
              <option value="DC">DC</option>
            </select>
            <Text w="56px">AC/DC</Text>
          </HStack>
        </WrapItem>
        <WrapItem>
          <Button size="sm" onClick={onAdd} disabled={!valid}>Add</Button>
        </WrapItem>
      </Wrap>
      {!valid && (
        <Text fontSize="xs" color="gray.500" mt={2}>
          Enter Voltage and either Power or Current to add a record.
        </Text>
      )}
    </Box>
  )
}
