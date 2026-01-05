// App sidebar with navigation links and sections.
import { Box, Flex, IconButton, Image } from "@chakra-ui/react"
import { useState } from "react"
import { FaBars } from "react-icons/fa"
import {
  DrawerBackdrop,
  DrawerBody,
  DrawerCloseTrigger,
  DrawerContent,
  DrawerRoot,
  DrawerTrigger,
} from "../../ui/drawer"
import SidebarItems from "../SidebarItems/SidebarItems"
import Logo from "/assets/images/scanergy-logo.svg"

const Sidebar = () => {
  const [open, setOpen] = useState(false)

  return (
    <>
      {/* Mobile */}
      <DrawerRoot
        placement="start"
        open={open}
        onOpenChange={(e) => setOpen(e.open)}
      >
        <DrawerBackdrop />
        <DrawerTrigger asChild>
          <IconButton
            variant="surface"
            color="inherit"
            display={{ base: "flex", md: "none" }}
            aria-label="Open Menu"
            position="absolute"
            zIndex="100"
            m={4}
          >
            <FaBars />
          </IconButton>
        </DrawerTrigger>
        <DrawerContent maxW="xs" position="relative">
          {/* Keep the close trigger above content */}
          <Image src={Logo} alt="Logo" maxW="3xs" p={2} h={14} w={14} ml={4} />
          <DrawerCloseTrigger backgroundColor={"red"} position="absolute" top={3} right={6} zIndex={2} />
          <DrawerBody>
            {/* Top padding so content doesn't sit under the close button */}
            <Flex flexDir="column" justify="space-between">
              <Box>
                <SidebarItems showAuthActions onClose={() => setOpen(false)} />
              </Box>
            </Flex>
          </DrawerBody>
        </DrawerContent>
      </DrawerRoot>

      {/* Desktop */}

      <Box
        display={{ base: "none", md: "flex" }}
        position="sticky"
        bg="bg.subtle"
        top={0}
        minW="15vw"
        h="100vh"
        p={4}
      >
        <Box w="100%">
          <SidebarItems />
        </Box>
      </Box>
    </>
  )
}

export default Sidebar
