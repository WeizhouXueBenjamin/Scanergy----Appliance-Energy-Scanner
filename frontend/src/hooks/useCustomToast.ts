// Hook wrapping toast notifications with sensible defaults.
"use client"

import { toaster } from "@/components/ui/toaster"

const useCustomToast = () => {
  const showSuccessToast = (description: string, duration = 4000) => {
    toaster.create({
      title: "Success!",
      description,
      type: "success",
      duration,
      meta: { closable: true },
    })
  }

  const showErrorToast = (description: string, duration = 10000) => {
    toaster.create({
      title: "Something went wrong!",
      description,
      type: "error",
      duration,
      meta: { closable: true },
    })
  }

  const showInformationToast = (description: string, duration = 6000) => {
    toaster.create({
      title: "Information",
      description,
      type: "info",
      duration,
      meta: { closable: true },
    })
  }

  return { showSuccessToast, showErrorToast, showInformationToast }
}

export default useCustomToast
