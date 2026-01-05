// Route for browsing, filtering, and viewing the appliance list.
import { createFileRoute } from "@tanstack/react-router";
import { Box, Container, Heading, Flex, Text, Button, Input, useBreakpointValue } from "@chakra-ui/react";
import { useState, useMemo, useEffect } from "react";
import { useApplianceList } from "@/context/ApplianceListContext";
import type { ApplianceEntry } from "@/types/appliance";
import FiltersPopover from "@/components/ApplianceList/FiltersPopover";
import SortMenu from "@/components/ApplianceList/SortMenu";
import ViewModeToggle from "@/components/ApplianceList/ViewModeToggle";
import GroupedTable from "@/components/ApplianceList/GroupedTable";
import GroupedGrid from "@/components/ApplianceList/GroupedGrid";
import { groupEntries, totalDailyWh as totalWh, type SortBy } from "@/components/ApplianceList/helpers";

function ApplianceListRoute() {
  const { entries, removeEntry, clearAll } = useApplianceList();
  const defaultViewMode = useBreakpointValue({ base: "grid", md: "table" }) as "table" | "grid";

  const [viewMode, setViewMode] = useState<"table" | "grid">(defaultViewMode);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState<"None" | "AC" | "DC">("None");
  const [filterVoltageMin, setFilterVoltageMin] = useState<number | null>(null);
  const [filterVoltageMax, setFilterVoltageMax] = useState<number | null>(null);
  const [filterPowerMin, setFilterPowerMin] = useState<number | null>(null);
  const [filterPowerMax, setFilterPowerMax] = useState<number | null>(null);
  const [filterWhMin, setFilterWhMin] = useState<number | null>(null);
  const [filterWhMax, setFilterWhMax] = useState<number | null>(null);
  const [sortBy, setSortBy] = useState<SortBy>("default");

  const filteredEntries = useMemo(() => {
    let list = entries.filter((e: ApplianceEntry) => {
      const matchesSearch = (e.model || "").toLowerCase().includes(searchTerm.toLowerCase());
      const matchesType = filterType === "None" || (filterType === "AC" ? e.isAC : !e.isAC);
  const matchesVoltage = (filterVoltageMin == null || e.volts >= filterVoltageMin) && (filterVoltageMax == null || e.volts <= filterVoltageMax);
      const matchesPower = (filterPowerMin == null || e.watts >= filterPowerMin) && (filterPowerMax == null || e.watts <= filterPowerMax);
  const matchesWh = (filterWhMin == null || e.dailyConsumption >= filterWhMin) && (filterWhMax == null || e.dailyConsumption <= filterWhMax);
      return matchesSearch && matchesType && matchesVoltage && matchesPower && matchesWh;
    });

    list.sort((a, b) => {
      switch (sortBy) {
        case "model-asc":
          return (a.model || "").localeCompare(b.model || "");
        case "model-desc":
          return (b.model || "").localeCompare(a.model || "");
        case "watts":
          return a.watts - b.watts;
        case "voltage":
          return a.volts - b.volts;
        case "dailyConsumption":
          return a.dailyConsumption - b.dailyConsumption;
        case "default":
        default:
          return 0;
      }
    });
    return list;
  }, [entries, searchTerm, filterType, filterVoltageMin, filterVoltageMax, filterPowerMin, filterPowerMax, filterWhMin, filterWhMax, sortBy]);

  const totalDailyWh = totalWh(filteredEntries);
  const grouped = useMemo(() => groupEntries(filteredEntries), [filteredEntries]);

  const resetFilters = () => {
    setFilterType("None");
    setFilterVoltageMin(null);
    setFilterVoltageMax(null);
    setFilterPowerMin(null);
    setFilterPowerMax(null);
    setFilterWhMin(null);
    setFilterWhMax(null);
    setSearchTerm("");
  };

  useEffect(() => { setViewMode("grid") }, [])
  useEffect(() => { if (defaultViewMode) setViewMode(defaultViewMode) }, [defaultViewMode]);

  return (
    <Box w="100%" px={4}>
      <Container maxW="container.xl" py={4}>
        <Heading size="lg" mb={4}>Appliance List</Heading>
        <Box mb={4} maxW="400px">
          <Input placeholder="Search appliances..." size="sm" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
        </Box>
        <Flex direction={{ base: "column", lg: "row" }} justify="space-between" align={{ base: "flex-start", lg: "center" }} gap={{ base: 3, md: 3 }} mb={4}>
          <Text fontSize="2xl" fontWeight="bold">Appliances</Text>
          <Flex gap={2} align="center" wrap={{ base: "wrap", md: "nowrap" }}>
            <FiltersPopover
              filterType={filterType}
              setFilterType={setFilterType}
              filterVoltageMin={filterVoltageMin}
              filterVoltageMax={filterVoltageMax}
              setFilterVoltageMin={setFilterVoltageMin}
              setFilterVoltageMax={setFilterVoltageMax}
              filterPowerMin={filterPowerMin}
              filterPowerMax={filterPowerMax}
              setFilterPowerMin={setFilterPowerMin}
              setFilterPowerMax={setFilterPowerMax}
              filterWhMin={filterWhMin}
              filterWhMax={filterWhMax}
              setFilterWhMin={setFilterWhMin}
              setFilterWhMax={setFilterWhMax}
              resetFilters={resetFilters}
            />
            <SortMenu sortBy={sortBy} setSortBy={setSortBy} />
            <ViewModeToggle viewMode={viewMode} setViewMode={setViewMode} />
            <Button size={{ base: "xs", md: "sm" }} variant="outline" colorPalette="red" onClick={clearAll} disabled={!entries.length}>Clear All</Button>
          </Flex>
        </Flex>
        {filteredEntries.length === 0 ? (
          <Text fontSize="sm" color="gray.500" textAlign="center" py={4}>No appliances found.</Text>
        ) : viewMode === "table" ? (
          <GroupedTable grouped={grouped} removeEntry={removeEntry} totalDailyWh={totalDailyWh} />
        ) : (
          <GroupedGrid grouped={grouped} removeEntry={removeEntry} totalDailyWh={totalDailyWh} />
        )}
      </Container>
    </Box>
  );
}

export const Route = createFileRoute("/_layout/appliance-list")({
  component: ApplianceListRoute,
});
