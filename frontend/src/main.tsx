/// <reference types="vite/client" />
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { RouterProvider, createRouter } from "@tanstack/react-router"
import { StrictMode } from "react"
import ReactDOM from "react-dom/client"
import { routeTree } from "./routeTree.gen"

import { OpenAPI } from "./client"
import { API_BASE } from "@/utils/api"
import { CustomProvider } from "./components/ui/provider"
import { ApplianceListProvider } from "./context/ApplianceListContext"

OpenAPI.BASE = API_BASE
// Provide token to generated client from localStorage when available
OpenAPI.TOKEN = async () => {
  const token = localStorage.getItem("access_token")
  return token ?? ""
}

const queryClient = new QueryClient()

const router = createRouter({ routeTree })
declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router
  }
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <CustomProvider>
      <ApplianceListProvider>
        <QueryClientProvider client={queryClient}>
          <RouterProvider router={router} />
        </QueryClientProvider>
      </ApplianceListProvider>
    </CustomProvider>
  </StrictMode>,
)