// Login page route for authenticating users.
import { useState } from "react"
import { createFileRoute } from "@tanstack/react-router"

import { Box, Container, VStack, Text, Button, Image, Input, InputGroup, Field, Flex } from "@chakra-ui/react"
import { FiLogIn, FiMail, FiLock, FiHome } from "react-icons/fi"
import { Link } from "@tanstack/react-router"
import useCustomToast from "@/hooks/useCustomToast"
import useAuth from "@/hooks/useAuth"

export const Route = createFileRoute("/login")({
  component: LoginPage,
})

function LoginPage() {
  useCustomToast() // initialize toasts (no direct use yet)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [errors, setErrors] = useState({ email: false, password: false })
  const { loginMutation } = useAuth()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()

    // Validate
    const newErrors = {
      email: !email,
      password: !password,
    }
    setErrors(newErrors)

    if (newErrors.email || newErrors.password) {
      return
    }


    // Call backend via useAuth hook
    loginMutation.mutate({ username: email, password })
  }

  return (
    <Box>
      <Flex position="absolute" top={4} right={4} zIndex={10}>
        <Link to="/" style={{ textDecoration: "none" }}>
          <Button colorScheme="teal" variant="ghost" size="sm">
            Back to Home <FiHome />
          </Button>
        </Link>
      </Flex>
      <Container
        maxW="100%"
        h="100vh"
        display="flex"
        alignItems="center"
        justifyContent="center"
      >
        <Box
          w={{ base: "100%", md: "400px" }}
          p={8}
          bg="white"
          borderRadius="lg"
          boxShadow="md"
          border="1px solid"
          borderColor="gray.100"
        >
          <VStack gap={6}>
            <Image
              src="/assets/images/scanergy-logo.svg"
              alt="Scanergy Logo"
              h="40px"
              mb={2}
            />

            <Text fontSize="2xl" fontWeight="bold" mb={2}>
              Admin Login
            </Text>

            <form onSubmit={handleLogin} style={{ width: "100%" }}>
              <VStack gap={4} w="100%" align="stretch">
                <Field.Root invalid={errors.email}>
                  <Field.Label>Email</Field.Label>
                  <InputGroup startElement={<FiMail />}>
                    <Input
                      type="email"
                      placeholder="your.email@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </InputGroup>
                  {errors.email && (
                    <Field.ErrorText>Email is required</Field.ErrorText>
                  )}
                </Field.Root>

                <Field.Root invalid={errors.password}>
                  <Field.Label>Password</Field.Label>
                  <InputGroup startElement={<FiLock />}>
                    <Input
                      type="password"
                      placeholder="Your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                  </InputGroup>
                  {errors.password && (
                    <Field.ErrorText>Password is required</Field.ErrorText>
                  )}
                </Field.Root>

                <Button
                  type="submit"
                  colorScheme="teal"
                  loading={loginMutation.isPending}
                  loadingText="Signing In"
                  w="100%"
                >
                  <FiLogIn style={{ marginRight: "0.5em" }} />
                  Sign In
                </Button>

                {/* Signup hidden for admin-only mode */}
                <Box textAlign="right">
                  <Link to="/recover-password" className="main-link">
                    Forgot password?
                  </Link>
                </Box>
              </VStack>
            </form>
          </VStack>
        </Box>
      </Container>
    </Box>
  )
}
