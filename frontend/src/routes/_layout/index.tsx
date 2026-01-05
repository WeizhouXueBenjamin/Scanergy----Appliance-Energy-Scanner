// Dashboard home route rendered inside the app layout.
import { Box, Container, VStack, Stack } from "@chakra-ui/react"
import { createFileRoute } from "@tanstack/react-router"
import { useState } from "react"
import { type ApplianceFormState as OcrFormState } from "@/types/appliance"
import { saveApplianceAndRelated } from "@/services/appliances"
import { API_BASE } from "@/utils/api"
import { useOcrAnalysis } from "@/hooks/useOcrAnalysis"
import useCustomToast from "@/hooks/useCustomToast"
import ImageUpload from "@/components/Dashboard/ImageUpload/ImageUpload"
import OCRResults from "@/components/Dashboard/OCRResults/OCRResults"
import ApplianceSpecifications from "@/components/Dashboard/ApplianceSpecifications/ApplianceSpecifications"
import { useApplianceList } from "@/context/ApplianceListContext"
import useAuth from "@/hooks/useAuth"
import type { ApplianceForm } from "@/types/appliance"
import { composePresenceMessage, validateApplianceBeforeSave } from "@/components/Dashboard/helper"

type ApplianceFormState = OcrFormState

export const Route = createFileRoute("/_layout/")({
  component: Dashboard,
})

function Dashboard() {
  const { showErrorToast, showSuccessToast, showInformationToast } = useCustomToast()
  const [applianceForm, setApplianceForm] = useState<ApplianceFormState>({ model: "" })
  const [applianceForms, setApplianceForms] = useState<ApplianceFormState[] | undefined>(undefined)
  const { analyze, loading: analysing } = useOcrAnalysis()
  const [saving, setSaving] = useState(false)
  const { addEntry } = useApplianceList()
  useAuth() // initialize auth (non-blocking)
  const [selectedImageFile, setSelectedImageFile] = useState<File | undefined>(undefined)
  const [detectedPairs, setDetectedPairs] = useState<Array<{ volts?: number; amps?: number; watts?: number }>>([])

  const handleImageChange = (file: File) => {
    if (file) {
      // Reset any existing OCR/spec fields to avoid confusion when new image arrives
  setApplianceForm({ model: "" })
      setApplianceForms(undefined)
      setDetectedPairs([])
      setSelectedImageFile(file)
      analyseImage(file)
    }
  }

  // function to analyse image using backend OCR API
  const analyseImage = async (imageFile: File) => {
    if (!imageFile) {
      showErrorToast("Please capture or select an image first")
      return
    }
    const result = await analyze(imageFile)
    if (!result.ok) {
      // Graceful fallback: allow manual entry even if OCR service is down
      showInformationToast("OCR service is unavailable. You can still enter values manually and save.")
      return
    }
    const { prepared, presence } = result
    setDetectedPairs(prepared.pairs)
    setApplianceForms(prepared.forms)
    setApplianceForm(prepared.primaryForm)

    let warned = false
    if (presence.presentNames.length <= 1) {
      showInformationToast(composePresenceMessage(presence.presentNames, presence.missing))
      warned = true
    }

    if ((prepared.numbers.watts !== undefined) || prepared.pairs.length > 0) {
      showSuccessToast("Appliance data extracted successfully")
    } else if (!warned) {
      showInformationToast("Some appliance data extracted. Please fill in missing fields.")
    }

    const inputEl = document.getElementById("appliance-image") as HTMLInputElement | null
    if (inputEl) inputEl.value = ""
  }

  const handleSaveAppliance = async (appliance: ApplianceForm) => {
    const validationError = validateApplianceBeforeSave(appliance, applianceForms)
    if (validationError) {
      showErrorToast(validationError)
      return
    }
    try {
      setSaving(true)
      const apiBase = (API_BASE || "").replace(/\/?$/, "")
      const result = await saveApplianceAndRelated({
        appliance,
        variants: applianceForms,
        selectedImageFile,
        addEntry,
        apiBase,
      })
      if (!result.ok) {
        showErrorToast(result.error)
        return
      }
      showSuccessToast("Appliance saved successfully")
      setTimeout(() => { window.location.reload() }, 600)
    } catch (e) {
      showErrorToast("Failed to connect to backend, cannot save.")
    } finally {
      setSaving(false)
    }
  }

  return (
    <Container maxW="100%">
      <Stack 
        direction={{ base: "column", lg: "row" }} 
        gap={{ base: 4, md: 6 }} 
        w="100%"
        align="stretch"
      >
        <Box w="100%">
          <VStack gap={{ base: 4, md: 6 }} w="100%">
            <ImageUpload onImageSelected={handleImageChange} loading={analysing} />
            <OCRResults detectedPairs={detectedPairs} applianceForm={applianceForm} applianceForms={applianceForms} />
          </VStack>
        </Box>
        <Box w="100%">
          <ApplianceSpecifications
            onSave={handleSaveAppliance}
            applianceForm={applianceForm}
            setApplianceForm={setApplianceForm}
            applianceForms={applianceForms}
            setApplianceForms={setApplianceForms}
            loading={saving}
          />
        </Box>
      </Stack>
    </Container>
  )
}
