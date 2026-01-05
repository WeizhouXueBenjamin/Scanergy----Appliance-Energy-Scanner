// Form/table to manage appliance specifications and their variants.
import { Box, VStack, HStack, Text, Icon, Input, Button, SimpleGrid, Field, Spinner } from "@chakra-ui/react"
import { FiFileText, FiSave } from "react-icons/fi"
import type { ApplianceForm, ApplianceFormState } from "@/types/appliance"
import type { ErrorState } from "@/types/misc"
import { useState } from "react"
import { reconcileVariant, type VariantLike } from "@/utils/variants"
import { VariantRow } from "./VariantRow"
import { AddVariantForm } from "./AddVariantForm"
import { deriveIsACByVoltage } from "@/utils/power"

function ApplianceSpecifications({ onSave, applianceForm, setApplianceForm, applianceForms, setApplianceForms, loading }: {
  onSave: (appliance: ApplianceForm) => void,
  applianceForm: ApplianceFormState,
  setApplianceForm: (form: ApplianceFormState) => void,
  applianceForms?: ApplianceFormState[],
  setApplianceForms?: (forms: ApplianceFormState[]) => void,
  loading?: boolean
}) {
  const [errorState, setErrorState] = useState<ErrorState>({})
  const [newVariant, setNewVariant] = useState<VariantLike>({})
  const hasAtLeastOneValidRecord = Array.isArray(applianceForms) && (applianceForms?.some(v => (v.volts ?? 0) > 0 && ((v.watts ?? 0) > 0 || (v.amps ?? 0) > 0)) ?? false)
  
  function updateApplianceField<K extends keyof ApplianceFormState>(
    key: K,
    value: ApplianceFormState[K]
  ) {
    setApplianceForm({ ...applianceForm, [key]: value })
    setErrorState(prev => ({ ...prev, [key]: false }))
  }

  function handleSave() {
    const errors: ErrorState = {
      // Daily hours is mandatory: error if undefined, negative or > 24
      dailyHours: (applianceForm.dailyHours === undefined) || (applianceForm.dailyHours < 0 || applianceForm.dailyHours > 24),
      surgeFactor: applianceForm.surgeFactor !== undefined && (applianceForm.surgeFactor < 1 || applianceForm.surgeFactor > 10),
      powerFactor: applianceForm.powerFactor !== undefined && (applianceForm.powerFactor < 0 || applianceForm.powerFactor > 1)
    }
    setErrorState(errors)
    const hasError = Object.values(errors).some(Boolean)

    // Require at least one energy parameter record (variant)
    const hasAtLeastOneVariant = (applianceForms && applianceForms.length > 0)
    if (!hasError && hasAtLeastOneVariant) {
      const primary = applianceForms![0]
      const inferredIsAC = applianceForm.isAC ?? deriveIsACByVoltage(primary.volts)
      // Build a minimal object using the first variant to satisfy types; parent will batch-save all variants.
      const formattedData: ApplianceForm = {
        voltage: {
          volts: primary.volts!,
          isAC: inferredIsAC ?? true,
        },
        appliance: {
          model: applianceForm.model ?? "",
          dailyHours: applianceForm.dailyHours,
        },
        reading: {
          watts: primary.watts!,
          amps: primary.amps!,
          wattHoursPerDay: applianceForm.dailyHours && primary.watts ? applianceForm.dailyHours * primary.watts : undefined,
          surgeFactor: applianceForm.surgeFactor,
          powerFactor: applianceForm.powerFactor,
        },
      }
      // dailyHours is required; do not delete it from payload
      if (formattedData.reading.wattHoursPerDay === undefined) delete formattedData.reading.wattHoursPerDay
      if (formattedData.reading.surgeFactor === undefined) delete formattedData.reading.surgeFactor
      if (formattedData.reading.powerFactor === undefined) delete formattedData.reading.powerFactor
      onSave(formattedData)
    }
  }

  const isDailyHoursInvalid = (
    applianceForm.dailyHours === undefined ||
    applianceForm.dailyHours < 0 ||
    applianceForm.dailyHours > 24
  )

  return (
    <Box
      backgroundColor="#FAFAFA"
      borderRadius="md"
      w="100%"
      p={6}
      border="1px solid #E5E5E5"
      boxShadow="sm"
      position="relative"
    >
      <VStack align="stretch" gap={4}>
        <HStack>
          <Icon as={FiFileText} boxSize={6} color="#008F96" />
          <Text fontSize="xl" fontWeight="bold">
            Appliance Specifications
          </Text>
        </HStack>
        <Text fontSize="sm" color="gray.500" mb={2}>
          Auto-filled from OCR or manually entered
        </Text>

        {/* Basic Information */}
        <SimpleGrid columns={{ base: 1, md: 1 }} gap={4}>
          <Box>
            <Field.Root invalid={false}>
              <Field.Label>Model</Field.Label>
              <Input
                placeholder="e.g., XYZ-100"
                value={applianceForm.model || ""}
                onChange={e => updateApplianceField("model", e.target.value)}
              />
            </Field.Root>
          </Box>
        </SimpleGrid>

        {/* Energy Parameter Record */}
        <Box>

          <Text fontWeight="semibold" mb={2}>Energy Parameter Record</Text>
          {/* Editable variant rows (if any) */}
          {applianceForms && applianceForms.length > 0 && (
            <VStack align="stretch" gap={3}>
              {applianceForms.map((vForm, i) => (
                <VariantRow
                  key={i}
                  vForm={vForm}
                  onChange={(nextPart) => {
                    if (!applianceForms || !setApplianceForms) return
                    const next = [...applianceForms]
                    const reconciled = reconcileVariant({
                      watts: nextPart.watts ?? next[i].watts,
                      volts: nextPart.volts ?? next[i].volts,
                      amps: nextPart.amps ?? next[i].amps,
                      isAC: nextPart.isAC ?? next[i].isAC,
                    })
                    next[i] = { ...next[i], ...reconciled }
                    setApplianceForms(next)
                  }}
                  onRemove={() => {
                    if (!applianceForms || !setApplianceForms) return
                    const next = applianceForms.filter((_, idx) => idx !== i)
                    setApplianceForms(next)
                  }}
                />
              ))}
            </VStack>
          )}

          {/* Always-visible add-variant mini form */}
          <AddVariantForm
            newVariant={newVariant}
            setNewVariant={setNewVariant}
            onAdd={() => {
              if (!setApplianceForms) return
              const v = reconcileVariant(newVariant)
              const next = [...(applianceForms ?? [])]
              next.push({
                model: applianceForm.model,
                watts: v.watts,
                volts: v.volts,
                amps: v.amps,
                isAC: v.isAC ?? applianceForm.isAC,
                dailyHours: applianceForm.dailyHours,
                surgeFactor: applianceForm.surgeFactor,
                powerFactor: applianceForm.powerFactor,
              })
              // No label property; nothing to set
              setApplianceForms(next)
              setNewVariant({})
            }}
          />
        </Box>

        {/* Usage & Additional Factors */}
        <VStack align="left" gap={2} mt={4}>
          <Box w="49%">
            <Field.Root invalid={!!errorState.dailyHours}>
              <Field.Label>Daily Hours (h/day)</Field.Label>
              <Input
                type="number"
                min={0}
                max={24}
                placeholder="e.g., 8"
                value={applianceForm.dailyHours !== undefined ? String(applianceForm.dailyHours) : ""}
                onChange={e => updateApplianceField("dailyHours", e.target.value === "" ? undefined : parseFloat(e.target.value))}
              />
              {errorState.dailyHours && (
                <Field.ErrorText>
                  {applianceForm.dailyHours === undefined
                    ? "This field is required"
                    : applianceForm.dailyHours < 0
                    ? "This value cannot be negative"
                    : applianceForm.dailyHours > 24
                    ? "Daily usage cannot exceed 24 hours"
                    : ""}
                </Field.ErrorText>
              )}
            </Field.Root>
          </Box>
          <HStack w="100%">
            {/* Surge Factor */}
            <Box flex={1}>
              <Field.Root invalid={!!errorState.surgeFactor}>
                <Field.Label>Surge Factor (1-10)</Field.Label>
                <Input
                  type="number"
                  min={1}
                  max={10}
                  step={0.1}
                  placeholder="e.g., 3"
                  value={applianceForm.surgeFactor !== undefined ? String(applianceForm.surgeFactor) : ""}
                  onChange={e => updateApplianceField("surgeFactor", e.target.value === "" ? undefined : parseFloat(e.target.value))}
                />
                {errorState.surgeFactor && (
                  <Field.ErrorText>
                    Value must be between 1 and 10
                  </Field.ErrorText>
                )}
              </Field.Root>
            </Box>
            {/* Power Factor */}
            <Box flex={1}>
              <Field.Root invalid={!!errorState.powerFactor}>
                <Field.Label>Power Factor (0-1)</Field.Label>
                <Input
                  type="number"
                  min={0}
                  max={1}
                  step={0.01}
                  placeholder="e.g., 0.95"
                  value={applianceForm.powerFactor !== undefined ? String(applianceForm.powerFactor) : ""}
                  onChange={e => updateApplianceField("powerFactor", e.target.value === "" ? undefined : parseFloat(e.target.value))}
                />
                {errorState.powerFactor && (
                  <Field.ErrorText>
                    Value must be between 0 and 1
                  </Field.ErrorText>
                )}
              </Field.Root>
            </Box>
          </HStack>
        </VStack>

        {/* Save button */}
        <Button
          colorScheme="teal"
          mt={2}
          width="stretch"
          onClick={handleSave}
          disabled={!hasAtLeastOneValidRecord || isDailyHoursInvalid}
        >
          <Icon as={FiSave} mr={2} />
          Save
        </Button>

        {/* Loading overlay */}
        {loading && (
          <Box position="absolute" inset={0} bg="blackAlpha.400" display="flex" alignItems="center" justifyContent="center">
            <HStack bg="white" p={3} borderRadius="md" boxShadow="md">
              <Spinner size="sm" />
              <Text>Saving Appliance…</Text>
            </HStack>
          </Box>
        )}
      </VStack>
    </Box>
  )
}


export default ApplianceSpecifications