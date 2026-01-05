// Top navigation bar with user actions and breadcrumbs.
import { Flex, Image, useBreakpointValue, Text, Button } from "@chakra-ui/react"
import { Link } from "@tanstack/react-router"
import { FiLogIn } from "react-icons/fi"

import Logo from "/assets/images/scanergy-logo.svg"
import useAuth from "@/hooks/useAuth";

function Navbar() {
  const display = useBreakpointValue({ base: "none", md: "flex" })
  const { user, logout } = useAuth();
  
  return (
    <Flex
      display={display}
      justify="space-between"
      position="sticky"
      color="#121212"
      align="center"
      bg="bg.muted"
      w="100%"
      borderBottom={"1px solid #D1D9E0"}
      top={0}
      p={4}
    >
      <Link to="/">
        <Flex align={"center"}>
          <Image src={Logo} alt="Logo" maxW="3xs" p={2} h={14} w={14} />
          <Text as="span" fontSize="2xl" ml={2}> Scanergy OCR Dashboard </Text>
        </Flex>
      </Link>
      
      {/* Auth area */}
      {user ? (
        <Flex gap={3} alignItems="center">
          <Text fontSize="sm">Hi, {user.full_name || user.email}</Text>
          <Link to="/settings">
            <Button variant="outline" size="sm">Settings</Button>
          </Link>
          <Button size="sm" variant="ghost" onClick={() => logout()}>
            Logout
          </Button>
        </Flex>
      ) : (
        <Flex gap={3} alignItems="center">
          <Link to="/login">
            <Button colorScheme="teal" size="sm">
              <FiLogIn /> Admin Login
            </Button>
          </Link>
        </Flex>
      )}
    </Flex>
  )
}

export default Navbar
