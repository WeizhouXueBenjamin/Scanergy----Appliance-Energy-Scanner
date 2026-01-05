// Table row showing a single appliance variant's specification fields.
import { HStack, Text, Input, Button, Wrap, WrapItem } from "@chakra-ui/react"
import type { ApplianceFormState } from "@/types/appliance"

export function VariantRow({ vForm, onChange, onRemove }: {
  vForm: ApplianceFormState
  onChange: (next: Partial<{ volts: number | undefined; amps: number | undefined; watts: number | undefined; isAC: boolean }>) => void
  onRemove: () => void
}) {
  return (
    <Wrap
      p={3}
      borderWidth="1px"
      borderColor="gray.200"
      borderRadius="md"
      bg="white"
      align="center"
      rowGap={2}
      columnGap={3}
    >
      <WrapItem>
        <HStack>
          <Input
            type="number"
            min={0}
            value={vForm.volts ?? ''}
            onChange={(e) => onChange({ volts: e.target.value === '' ? undefined : parseFloat(e.target.value) })}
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
            value={vForm.amps ?? ''}
            onChange={(e) => onChange({ amps: e.target.value === '' ? undefined : parseFloat(e.target.value) })}
            w={{ base: "80px", sm: "100px", md: "110px" }}
            size="sm"
            placeholder="Current"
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
            value={vForm.watts ?? ''}
            onChange={(e) => onChange({ watts: e.target.value === '' ? undefined : parseFloat(e.target.value) })}
            w={{ base: "80px", sm: "100px", md: "110px" }}
            size="sm"
            placeholder="Wattage"
            aria-label="Watts"
          />
          <Text>W</Text>
        </HStack>
      </WrapItem>
      <WrapItem>
        <HStack>
          <select
            value={(vForm.isAC ?? true) ? "AC" : "DC"}
            onChange={(e) => onChange({ isAC: e.target.value === "AC" })}
            style={{ padding: "6px", borderRadius: "6px", border: "1px solid #E5E5E5", background: "white" }}
            aria-label="AC or DC"
          >
            <option value="AC">AC</option>
            <option value="DC">DC</option>
          </select>
        </HStack>
      </WrapItem>
      <WrapItem marginLeft="auto">
        <Button variant="outline" size="sm" onClick={onRemove}>Remove</Button>
      </WrapItem>
    </Wrap>
  )
}
