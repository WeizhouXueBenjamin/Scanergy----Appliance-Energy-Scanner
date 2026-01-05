// Root route: sets up global providers/layout and renders the router outlet.
import { Outlet, createRootRoute } from "@tanstack/react-router"
import { Box, Text } from "@chakra-ui/react"

import NotFound from "@/components/Common/NotFound"

const EnvBanner = () => {
	const env = import.meta.env.VITE_ENV as string | undefined
	if (!env || env.toLowerCase() === "production") return null
	const label = env.toUpperCase()
	const bg = env === "staging" ? "purple.600" : "gray.700"
	return (
		<Box w="100%" bg={bg} color="white" py={1} px={3} textAlign="center">
			<Text fontSize="xs" fontWeight="bold">{label} environment</Text>
		</Box>
	)
}

export const Route = createRootRoute({
	component: () => (
		<>
			<EnvBanner />
			<Outlet />
		</>
	),
	notFoundComponent: NotFound,
})