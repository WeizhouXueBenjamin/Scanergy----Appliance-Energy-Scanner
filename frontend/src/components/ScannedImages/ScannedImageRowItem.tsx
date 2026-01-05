// Table row component rendering a single scanned image record.
import React from "react"
import { Box, Button, Image, Input, Table, Text } from "@chakra-ui/react"
import { Checkbox } from "@/components/ui/checkbox"

import { ScannedImageRow } from "@/types/appliance"

type Props = {
  row: ScannedImageRow
  apiBase: string
  checked: boolean
  onToggle: (checked: boolean) => void
  onPreview: (imgUrl: string) => void
  editing: Partial<ScannedImageRow> | undefined
  onFieldChange: (field: keyof ScannedImageRow, value: any) => void
  onUpdate: () => void
  onDelete: () => void
}

const parseNumInput = (val: string): number | undefined => {
  if (val === "") return undefined
  const n = Number(val)
  return Number.isNaN(n) ? undefined : n
}

export const ScannedImageRowItem: React.FC<Props> = ({
  row,
  apiBase,
  checked,
  onToggle,
  onPreview,
  editing,
  onFieldChange,
  onUpdate,
  onDelete,
}) => {
  return (
    <Table.Row key={row.id}>
      <Table.Cell textAlign="center" py={3} px={2}>
        <Checkbox
          checked={checked}
          onCheckedChange={({ checked }) => onToggle(Boolean(checked))}
          aria-label={`Select ${row.model || row.sku || row.id}`}
        />
      </Table.Cell>
      <Table.Cell textAlign="center" py={3} px={2}>
        <Box
          position="relative"
          display="inline-block"
          cursor="pointer"
          onClick={() => {
            onPreview(`${apiBase}${row.imageUrl}`)
          }}
          _hover={{ filter: "brightness(0.5)" }}
        >
          <Image
            src={`${apiBase}${row.imageUrl}`}
            alt="Scanned"
            boxSize="80px"
            borderRadius="md"
            border="1px solid #eee"
          />
          <Box
            position="absolute"
            top={0}
            left={0}
            w="100%"
            h="100%"
            display="flex"
            alignItems="center"
            justifyContent="center"
            opacity={0}
            _hover={{ opacity: 1, bg: "rgba(0,0,0,0.6)" }}
            borderRadius="md"
            transition="opacity 0.2s"
            pointerEvents="none"
          >
            <Text color="white" fontWeight="bold" fontSize="lg">Preview</Text>
          </Box>
        </Box>
      </Table.Cell>
      <Table.Cell textAlign="center" py={3} px={2}>
        <Input
          value={editing?.model ?? row.model ?? ""}
          onChange={e => onFieldChange("model", e.target.value)}
          size="sm"
        />
      </Table.Cell>
      <Table.Cell textAlign="center" py={3} px={2}>
        <Input
          value={editing?.sku ?? row.sku ?? ""}
          onChange={e => onFieldChange("sku", e.target.value)}
          size="sm"
        />
      </Table.Cell>
      <Table.Cell textAlign="center" py={3} px={2}>
        <Input
          value={editing?.brand ?? row.brand ?? ""}
          onChange={e => onFieldChange("brand", e.target.value)}
          size="sm"
        />
      </Table.Cell>
      <Table.Cell textAlign="center" py={3} px={2}>
        <Input
          type="number"
          step="any"
          value={(editing?.volts ?? row.volts ?? "") as any}
          onChange={e => onFieldChange("volts", parseNumInput(e.target.value))}
          size="sm"
        />
      </Table.Cell>
      <Table.Cell textAlign="center" py={3} px={2}>
        <Input
          type="number"
          step="any"
          value={(editing?.amps ?? row.amps ?? "") as any}
          onChange={e => onFieldChange("amps", parseNumInput(e.target.value))}
          size="sm"
        />
      </Table.Cell>
      <Table.Cell textAlign="center" py={3} px={2}>
        <Input
          type="number"
          step="any"
          value={(editing?.watts ?? row.watts ?? "") as any}
          onChange={e => onFieldChange("watts", parseNumInput(e.target.value))}
          size="sm"
        />
      </Table.Cell>
      <Table.Cell textAlign="center" py={3} px={2}>
        <Input
          type="number"
          step="any"
          value={(editing?.surgeFactor ?? row.surgeFactor ?? "") as any}
          onChange={e => onFieldChange("surgeFactor", parseNumInput(e.target.value))}
          size="sm"
        />
      </Table.Cell>
      <Table.Cell textAlign="center" py={3} px={2}>
        <Input
          type="number"
          step="any"
          value={(editing?.powerFactor ?? row.powerFactor ?? "") as any}
          onChange={e => onFieldChange("powerFactor", parseNumInput(e.target.value))}
          size="sm"
        />
      </Table.Cell>
      <Table.Cell textAlign="center" py={3} px={2}>
        <select
          value={(editing?.isAC ?? row.isAC) ? "AC" : "DC"}
          onChange={(e: React.ChangeEvent<HTMLSelectElement>) => onFieldChange("isAC", e.target.value === "AC")}
          style={{
            padding: "6px",
            borderRadius: "6px",
            border: "1px solid #E5E5E5",
            background: "white",
            width: "100%"
          }}
        >
          <option value="AC">AC</option>
          <option value="DC">DC</option>
        </select>
      </Table.Cell>
      <Table.Cell textAlign="center" py={3} px={2}>
        <Input
          type="number"
          step="any"
          value={(editing?.dailyHours ?? row.dailyHours ?? "") as any}
          onChange={e => onFieldChange("dailyHours", parseNumInput(e.target.value))}
          size="sm"
        />
      </Table.Cell>
      <Table.Cell textAlign="center" py={3} px={2}>
        <Input
          type="number"
          step="any"
          value={(editing?.dailyConsumption ?? row.dailyConsumption ?? "") as any}
          onChange={e => onFieldChange("dailyConsumption", parseNumInput(e.target.value))}
          size="sm"
        />
      </Table.Cell>
      <Table.Cell textAlign="center" py={3} px={2}>
        <Input
          value={editing?.notes ?? row.notes ?? ""}
          onChange={e => onFieldChange("notes", e.target.value)}
          placeholder="Add notes"
          size="sm"
          borderRadius="md"
          bg="white"
        />
      </Table.Cell>
      <Table.Cell>
        <Box display="flex" gap={2} justifyContent="center">
          <Button size="sm" colorScheme="teal" onClick={onUpdate}>
            Update
          </Button>
          <Button size="sm" colorScheme="red" variant="outline" onClick={onDelete}>
            Delete
          </Button>
        </Box>
      </Table.Cell>
    </Table.Row>
  )
}
