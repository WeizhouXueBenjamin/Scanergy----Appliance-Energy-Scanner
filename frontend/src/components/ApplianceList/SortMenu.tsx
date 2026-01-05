// Sort menu for selecting sort key and direction in the appliance list.
import { Button, Menu } from "@chakra-ui/react"
import type { SortBy } from "./helpers"

export default function SortMenu({ sortBy, setSortBy }: { sortBy: SortBy; setSortBy: (v: SortBy) => void }) {
  return (
    <Menu.Root>
      <Menu.Trigger>
        <Button size={{ base: "xs", md: "sm" }} variant="solid">
          Sort: { sortBy === "default" ? "Default" : sortBy === "model-asc" ? "Model (A-Z)" : sortBy === "model-desc" ? "Model (Z-A)" : sortBy === "watts" ? "Power" : sortBy === "voltage" ? "Voltage" : "Daily Wh" }
        </Button>
      </Menu.Trigger>

      <Menu.Positioner>
        <Menu.Content>
          <Menu.Item value="default" onSelect={() => setSortBy("default")}>Default</Menu.Item>
          <Menu.Item value="model-asc" onSelect={() => setSortBy("model-asc")}>Model (A-Z)</Menu.Item>
          <Menu.Item value="model-desc" onSelect={() => setSortBy("model-desc")}>Model (Z-A)</Menu.Item>
          <Menu.Item value="watts" onSelect={() => setSortBy("watts")}>Power</Menu.Item>
          <Menu.Item value="voltage" onSelect={() => setSortBy("voltage")}>Voltage</Menu.Item>
          <Menu.Item value="dailyConsumption" onSelect={() => setSortBy("dailyConsumption")}>Daily Wh</Menu.Item>
        </Menu.Content>
      </Menu.Positioner>
    </Menu.Root>
  )
}
