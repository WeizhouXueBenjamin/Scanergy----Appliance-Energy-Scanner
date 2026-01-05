// Password recovery request route to email a reset link/token.
import { Container, Heading, Input, Text, Box, Code, VStack } from "@chakra-ui/react"
import { useState } from "react"
import { useMutation } from "@tanstack/react-query"
import { createFileRoute } from "@tanstack/react-router"
import { type SubmitHandler, useForm } from "react-hook-form"
import { FiMail } from "react-icons/fi"

import { type ApiError, LoginService } from "@/client"
import { Button } from "@/components/ui/button"
import { Field } from "@/components/ui/field"
import { InputGroup } from "@/components/ui/input-group"
import { PasswordInput } from "@/components/ui/password-input"
import useCustomToast from "@/hooks/useCustomToast"
import { emailPattern } from "@/utils/validation"
import useErrorHandler from "@/hooks/useErrorHandler"

interface FormData { email: string }
interface ResetForm { new_password: string; confirm_password: string }

export const Route = createFileRoute("/recover-password")({
  component: RecoverPassword,
})

function RecoverPassword() {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormData>()
  const {
    register: registerReset,
    handleSubmit: handleSubmitReset,
    getValues: getValuesReset,
    reset: resetReset,
    formState: { errors: resetErrors },
  } = useForm<ResetForm>({
    mode: "onBlur",
    criteriaMode: "all",
    defaultValues: { new_password: "" },
  })
  const { showSuccessToast } = useCustomToast()
  const handleError = useErrorHandler()

  const [devResetInfo, setDevResetInfo] = useState<{ link?: string; token?: string } | null>(null)

  const recoverPassword = async (data: FormData) => {
    return await LoginService.recoverPassword({
      email: data.email,
    })
  }

  const mutation = useMutation({
    mutationFn: recoverPassword,
    onSuccess: (res: any) => {
      // Non-production: backend returns token/link; enable direct reset UI
      if (res && typeof res === "object" && (res.reset_link || res.token)) {
        setDevResetInfo({ link: res.reset_link, token: res.token })
        showSuccessToast("Recovery token generated.")
        return
      }
      // Production: email sent
      setDevResetInfo(null)
      showSuccessToast("Password recovery email sent successfully.")
      reset()
    },
    onError: (err: ApiError) => {
      handleError(err)
    },
  })

  const onSubmit: SubmitHandler<FormData> = async (data) => {
    mutation.mutate(data)
  }

  const onSubmitReset: SubmitHandler<ResetForm> = async (data) => {
    if (!devResetInfo?.token) return
    try {
      await LoginService.resetPassword({
        requestBody: { new_password: data.new_password, token: devResetInfo.token },
      })
      showSuccessToast("Password updated successfully.")
      resetReset()
      setDevResetInfo(null)
    } catch (err: any) {
      handleError(err)
    }
  }

  return (
    <Container
      as="form"
      onSubmit={handleSubmit(onSubmit)}
      h="100vh"
      maxW="sm"
      alignItems="stretch"
      justifyContent="center"
      gap={4}
      centerContent
    >
      <Heading size="xl" color="ui.main" textAlign="center" mb={2}>
        Password Recovery
      </Heading>
      <Text textAlign="center">
        A password recovery email will be sent to the registered account.
      </Text>
      <Field invalid={!!errors.email} errorText={errors.email?.message}>
        <InputGroup w="100%" startElement={<FiMail />}>
          <Input
            id="email"
            {...register("email", {
              required: "Email is required",
              pattern: emailPattern,
            })}
            placeholder="Email"
            type="email"
          />
        </InputGroup>
      </Field>
      <Button variant="solid" type="submit" loading={isSubmitting}>
        Continue
      </Button>
      {devResetInfo && (
        <Box id="recover-extra-info" mt={6} p={4} borderWidth="1px" borderRadius="md" w="100%" bg="gray.50">
          <VStack alignItems="flex-start" gap={2}>
            <Text fontWeight="semibold">Emails are disabled.</Text>
            <Text>Use the link below to reset your password:</Text>
            {devResetInfo.link && (
              <a href={devResetInfo.link} target="_blank" rel="noopener noreferrer" style={{ color: "#2C7A7B" }}>
                {devResetInfo.link}
              </a>
            )}
            {devResetInfo.token && (
              <Text>
                Token: <Code>{devResetInfo.token}</Code>
              </Text>
            )}
            {/* Direct reset form (non-production) */}
            {devResetInfo.token && (
              <Box as="form" onSubmit={handleSubmitReset(onSubmitReset)} w="100%" mt={2}>
                <PasswordInput
                  type="new_password"
                  errors={resetErrors}
                  {...registerReset("new_password", { required: "New password is required", minLength: { value: 8, message: "Password must be at least 8 characters" } })}
                  placeholder="New Password"
                />
                <PasswordInput
                  type="confirm_password"
                  errors={resetErrors}
                  {...registerReset("confirm_password", {
                    required: "Confirm your password",
                    validate: (val) => val === getValuesReset("new_password") || "The passwords do not match",
                  })}
                  placeholder="Confirm Password"
                />
                <Button variant="solid" type="submit" mt={2}>
                  Set New Password
                </Button>
              </Box>
            )}
          </VStack>
        </Box>
      )}
    </Container>
  )
}
