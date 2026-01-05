// Component to display OCR analysis results and extracted fields.
import { Box, VStack, HStack, Text, Icon, SimpleGrid } from "@chakra-ui/react"
import { FiEye } from "react-icons/fi"
import type { OCRResultsProps } from "@/types/appliance-list-context"

function OCRResults({ detectedPairs, applianceForm, applianceForms }: OCRResultsProps) {
  const fmt2s = (v?: number) => (v === undefined || v === null || Number.isNaN(v) ? "-" : v.toFixed(2))
  const forms = applianceForms && applianceForms.length > 0
    ? applianceForms
    : (applianceForm ? [applianceForm] : [])

  const anyForm = forms.find(f => (
    [f.model, f.watts, f.volts, f.amps, f.powerFactor, f.surgeFactor, f.dailyHours]
      .some(v => v !== undefined && v !== null && v !== "")
  ))
  const hasAny = Boolean(anyForm)

  return (
    <Box
      backgroundColor="#FAFAFA"
      borderRadius="md"
      p={6}
	  w="100%"
      border="1px solid #E5E5E5"
      boxShadow="sm"
    >
      <VStack align="stretch">
        <HStack>
          <Icon as={FiEye} boxSize={6} color="#008F96" />
          <Text fontSize="xl" fontWeight="bold">
            OCR Results
          </Text>
        </HStack>
        {!hasAny ? (
          <>
            <Text fontSize="sm" color="gray.500" mb={6}>
              Upload an image to see OCR results and accuracy metrics
            </Text>
            <Box
              minH="120px"
              display="flex"
              alignItems="center"
              justifyContent="center"
              color="gray.600"
            >
              <Text>
                No OCR results yet. Upload an image to get started.
              </Text>
            </Box>
          </>
        ) : (
          <VStack align="stretch" gap={4}>
            {!!detectedPairs && detectedPairs.length > 0 && (
              <Box>
                <Text fontWeight="semibold" color="gray.700" mb={2}>Detected output options</Text>
                <SimpleGrid columns={{ base: 1, md: 2 }} gap={2}>
                  {detectedPairs.map((p, i) => (
                    <HStack key={i} gap={2} align="center">
                      <Box px={2} py={1} borderRadius="md" bg="gray.100" color="gray.700" fontSize="sm">
                        {fmt2s(p.volts)} V
                      </Box>
                      <Box px={2} py={1} borderRadius="md" bg="gray.100" color="gray.700" fontSize="sm">
                        {fmt2s(p.amps)} A
                      </Box>
                      <Box px={2} py={1} borderRadius="md" bg="gray.100" color="gray.700" fontSize="sm">
                        W: {fmt2s(p.watts)}
                      </Box>
                    </HStack>
                  ))}
                </SimpleGrid>
              </Box>
            )}
            {forms.map((form, idx) => {
              // Compute display values live so the section updates as inputs change
              const volts = form.volts
              const isAC = (form.isAC ?? applianceForm?.isAC ?? true)
              const pf = (form.powerFactor ?? applianceForm?.powerFactor)
              const pfAdj = (isAC && pf !== undefined) ? pf : undefined
              // Preserve OCR amps if present; otherwise compute from W & V (respect PF for AC)
              const watts = form.watts ?? ((form.amps !== undefined && volts !== undefined && volts > 0)
                ? (pfAdj ? form.amps * volts * pfAdj : form.amps * volts)
                : undefined)
              const amps = form.amps ?? ((watts !== undefined && volts !== undefined && volts > 0)
                ? (pfAdj ? watts / (volts * pfAdj) : watts / volts)
                : undefined)
              const dailyHours = (applianceForm?.dailyHours ?? form.dailyHours)
              const whPerDay = (dailyHours !== undefined && watts !== undefined) ? dailyHours * watts : (applianceForm?.dailyConsumption ?? form.dailyConsumption)
              const surgeFactor = form.surgeFactor ?? applianceForm?.surgeFactor
              const powerFactor = pf

              // Detect mismatch if all three are present and disagree by >10%
              let mismatch: string | null = null
              if (watts !== undefined && volts !== undefined && volts > 0 && amps !== undefined) {
                const expectedW = pfAdj ? volts * amps * pfAdj : volts * amps
                const diff = Math.abs(expectedW - watts)
                const rel = diff / Math.max(1, watts)
                if (rel > 0.1) {
                  mismatch = `Note: W,V,A are inconsistent (expected ~${expectedW.toFixed(2)} W)`
                }
              }

              return (
                <Box key={idx} overflowX="auto" borderWidth={forms.length > 1 ? "1px" : undefined} borderColor={forms.length > 1 ? "gray.200" : undefined} borderRadius="md">
                  <Box as="table" width="100%" borderCollapse="collapse" fontSize="sm">
                    <Box as="tbody">
                      <Box as="tr">
                        <Box as="td" p={2} borderBottom="1px solid #EDF2F7">Appliance</Box>
                        <Box as="td" p={2} borderBottom="1px solid #EDF2F7">{form.model || "-"}</Box>
                      </Box>
                      <Box as="tr">
                        <Box as="td" p={2} borderBottom="1px solid #EDF2F7">Power (Watts)</Box>
                        <Box as="td" p={2} borderBottom="1px solid #EDF2F7">{fmt2s(watts)}</Box>
                      </Box>
                      <Box as="tr">
                        <Box as="td" p={2} borderBottom="1px solid #EDF2F7">Voltage (V)</Box>
                        <Box as="td" p={2} borderBottom="1px solid #EDF2F7">{fmt2s(volts)}</Box>
                      </Box>
                      <Box as="tr">
                        <Box as="td" p={2} borderBottom="1px solid #EDF2F7">Current (A)</Box>
                        <Box as="td" p={2} borderBottom="1px solid #EDF2F7">{fmt2s(amps)}</Box>
                      </Box>
                      <Box as="tr">
                        <Box as="td" p={2} borderBottom="1px solid #EDF2F7">Power Type</Box>
                        <Box as="td" p={2} borderBottom="1px solid #EDF2F7">
                          <Box as="span" px={2} py={1} borderRadius="md" bg={isAC ? "teal.50" : "purple.50"} color={isAC ? "teal.700" : "purple.700"}>
                            {isAC ? "AC" : "DC"}
                          </Box>
                        </Box>
                      </Box>
                      <Box as="tr">
                        <Box as="td" p={2} borderBottom="1px solid #EDF2F7">Daily Hours (h/day)</Box>
                        <Box as="td" p={2} borderBottom="1px solid #EDF2F7">{fmt2s(dailyHours)}</Box>
                      </Box>
                      <Box as="tr">
                        <Box as="td" p={2} borderBottom="1px solid #EDF2F7">Surge Factor</Box>
                        <Box as="td" p={2} borderBottom="1px solid #EDF2F7">{fmt2s(surgeFactor)}</Box>
                      </Box>
                      <Box as="tr">
                        <Box as="td" p={2} borderBottom="1px solid #EDF2F7">Power Factor</Box>
                        <Box as="td" p={2} borderBottom="1px solid #EDF2F7">{fmt2s(powerFactor)}</Box>
                      </Box>
                      <Box as="tr">
                        <Box as="td" p={2} borderBottom="1px solid #EDF2F7">Daily Watt Hours (Wh/day)</Box>
                        <Box as="td" p={2} borderBottom="1px solid #EDF2F7">{fmt2s(whPerDay)}</Box>
                      </Box>
                      {mismatch && (
                        <Box as="tr">
                          <Box as="td" p={2} borderBottom="1px solid #EDF2F7" color="orange.600">Warning</Box>
                          <Box as="td" p={2} borderBottom="1px solid #EDF2F7" color="orange.600">{mismatch}. We keep the image values and only compute missing fields.</Box>
                        </Box>
                      )}
                    </Box>
                  </Box>
                </Box>
              )
            })}
          </VStack>
        )}
      </VStack>
    </Box>
  )
}

export default OCRResults