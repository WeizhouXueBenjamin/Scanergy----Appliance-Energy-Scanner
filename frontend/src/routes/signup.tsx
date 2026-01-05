// Sign-up route (disabled in admin-only mode; kept for completeness).
// Sign-up page route for creating a new account.
import { Container, Flex, Image, Input, Text, Box } from "@chakra-ui/react"
import {
  Link as RouterLink,
  createFileRoute,
  redirect,
  useNavigate
} from "@tanstack/react-router"
import useCustomToast from "@/hooks/useCustomToast"
import { type SubmitHandler, useForm } from "react-hook-form"
import { FiHome, FiLock, FiUser } from "react-icons/fi"

import type { UserRegister } from "@/client"
import { Button } from "@/components/ui/button"
import { Field } from "@/components/ui/field"
import { InputGroup } from "@/components/ui/input-group"
import { PasswordInput } from "@/components/ui/password-input"
import useAuth from "@/hooks/useAuth"
import { confirmPasswordRules, emailPattern, passwordRules } from "@/utils/validation"
import Logo from "/assets/images/scanergy-logo.svg"

export const Route = createFileRoute("/signup")({
  component: SignUp,
  beforeLoad: async () => {
    // Admin-only mode: disable signup
    throw redirect({ to: "/login" })
  },
})

interface UserRegisterForm extends UserRegister {
  confirm_password: string
}

function SignUp() {
  const { showErrorToast, showSuccessToast } = useCustomToast()
  const { signUpMutation } = useAuth()
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<UserRegisterForm>({
    mode: "onBlur",
    criteriaMode: "all",
    defaultValues: {
      email: "",
      full_name: "",
      password: "",
      confirm_password: "",
    },
  })

  const onSubmit: SubmitHandler<UserRegisterForm> = (data) => {
    const { confirm_password, ...userData } = data;
    signUpMutation.mutate(userData, {
      onSuccess: () => {
        showSuccessToast("Account created! Please log in.");
        navigate({ to: "/login" });
      },
      onError: (error) => {
        showErrorToast(error.message || "Signup failed");
      }
    });
  }

  return (
    <Box>
      <Flex position="absolute" top={4} right={4} zIndex={10}>
        <RouterLink to="/" style={{ textDecoration: "none" }}>
          <Button
            
            colorScheme="teal"
            variant="ghost"
            size="sm"
          >
            Back to Home <FiHome />
          </Button>
          
        </RouterLink>
      </Flex>
      <>
        <Flex flexDir={{ base: "column", md: "row" }} justify="center" h="100vh">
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
            <Image
              src={Logo}
              alt="FastAPI logo"
              height="auto"
              maxW="2xs"
              alignSelf="center"
              mb={4}
            />
            <Field
              invalid={!!errors.full_name}
              errorText={errors.full_name?.message}
            >
              <InputGroup w="100%" startElement={<FiUser />}>
                <Input
                  id="full_name"
                  minLength={3}
                  {...register("full_name", {
                    required: "Full Name is required",
                  })}
                  placeholder="Full Name"
                  type="text"
                />
              </InputGroup>
            </Field>

            <Field invalid={!!errors.email} errorText={errors.email?.message}>
              <InputGroup w="100%" startElement={<FiUser />}>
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
            <PasswordInput
              type="password"
              startElement={<FiLock />}
              {...register("password", passwordRules())}
              placeholder="Password"
              errors={errors}
            />
            <PasswordInput
              type="confirm_password"
              startElement={<FiLock />}
              {...register("confirm_password", confirmPasswordRules(getValues))}
              placeholder="Confirm Password"
              errors={errors}
            />
            <Button variant="solid" type="submit" loading={isSubmitting}>
              Sign Up
            </Button>
            <Text>
              Already have an account?{" "}
              <RouterLink to="/login" className="main-link">
                Log In
              </RouterLink>
            </Text>
          </Container>
        </Flex>
      </>
    </Box>
  )
}

export default SignUp
