// Sidebar items definition and rendering for navigation.
import { Stack, Flex, Icon, Text } from "@chakra-ui/react"
import { useNavigate, useRouterState } from "@tanstack/react-router"
import { FiBriefcase, FiHome, FiDatabase, FiLogIn, FiLogOut, FiSettings } from "react-icons/fi"
import useAuth from "@/hooks/useAuth"


const baseItems = [
  { icon: FiHome, title: "Dashboard", path: "/" },
  { icon: FiBriefcase, title: "Appliance List", path: "/appliance-list" },
]

interface SidebarItemsProps {
  onClose?: () => void
  /**
   * When true, show Login/Logout/Settings actions inside the sidebar list (for mobile drawer)
   * Defaults to false so desktop sidebar won't duplicate navbar actions
   */
  showAuthActions?: boolean
}

const SidebarItems = ({ onClose, showAuthActions = false }: SidebarItemsProps) => {
  const { location } = useRouterState()
  const currentPath = location.pathname

  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const items = [...baseItems]
    // Admin-only items
    if (user?.is_superuser) {
      items.push({
        icon: FiDatabase,
        title: "Scanned Images",
        path: "/admin-scanned-images",
      })
    }

  const listItems = items.map(({ icon, title, path }) => {
    const isActive = currentPath === path
    return (
      <Flex
        key={title}
        role="button"
        gap={3}
        px={3}
        py={2}
        bg={isActive ? "hsl(37, 80%, 58%)" : "transparent"}
        color={isActive ? "white" : "inherit"}
        _hover={{
          background: isActive ? "hsl(37, 80%, 58%)" : "orange.100",
        }}
        alignItems="center"
        fontSize="sm"
        borderRadius="md"
        onClick={() => {
          navigate({ to: path as any })
          onClose?.()
        }}
      >
        <Icon as={icon} alignSelf="center" h={5} w={5}/>
        <Text fontSize="14px" fontWeight="semibold">{title}</Text>
      </Flex>
    )
  })

  return (
    <Stack gap="1">
      {listItems}

      {showAuthActions && (
        <>
          {/* Divider-like spacing */}
          <Flex h={3} />
          {/* Auth actions (mobile drawer only) */}
          {user ? (
            <>
              <Flex
                role="button"
                gap={3}
                px={3}
                py={2}
                alignItems="center"
                fontSize="sm"
                borderRadius="md"
                _hover={{ background: "orange.100" }}
                onClick={() => {
                  navigate({ to: "/settings" })
                  onClose?.()
                }}
              >
                <Icon as={FiSettings} h={5} w={5} />
                <Text fontSize="14px" fontWeight="semibold">Settings</Text>
              </Flex>
              <Flex
                role="button"
                gap={3}
                px={3}
                py={2}
                alignItems="center"
                fontSize="sm"
                borderRadius="md"
                _hover={{ background: "orange.100" }}
                onClick={() => {
                  logout()
                  onClose?.()
                }}
              >
                <Icon as={FiLogOut} h={5} w={5} />
                <Text fontSize="14px" fontWeight="semibold">Logout</Text>
              </Flex>
            </>
          ) : (
            <Flex
              role="button"
              gap={3}
              px={3}
              py={2}
              alignItems="center"
              fontSize="sm"
              borderRadius="md"
              _hover={{ background: "orange.100" }}
              onClick={() => {
                navigate({ to: "/login" })
                onClose?.()
              }}
            >
              <Icon as={FiLogIn} h={5} w={5} />
              <Text fontSize="14px" fontWeight="semibold">Admin Login</Text>
            </Flex>
          )}
        </>
      )}
    </Stack>
  )
}

export default SidebarItems
