// Hook to manage authentication state, tokens, and auth-driven navigation.
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useNavigate } from "@tanstack/react-router"
import { useState } from "react"

import {
  type Body_login_login_access_token as AccessToken,
  type ApiError,
  LoginService,
  type UserPublic,
  type UserRegister,
  UsersService,
} from "@/client"
import useErrorHandler from "@/hooks/useErrorHandler"
import useCustomToast from "@/hooks/useCustomToast"

const isLoggedIn = () => {
  return localStorage.getItem("access_token") !== null
}

const useAuth = () => {
  const [error, setError] = useState<string | null>(null)
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { data: user , isLoading } = useQuery<UserPublic | null, Error>({
    queryKey: ["currentUser"],
    queryFn: async () => {
      try {
        // Use generated client; OpenAPI.TOKEN is configured in main.tsx
        return await UsersService.readUserMe()
      } catch (err: any) {
        // If unauthorized, clear token and redirect to login
        if (err.status === 401) {
          localStorage.removeItem("access_token")
          navigate({ to: "/login" })
          return null
        }
        throw err
      }
    },
    enabled: isLoggedIn(),
  })

  const handleError = useErrorHandler()

  const signUpMutation = useMutation({
    mutationFn: (data: UserRegister) =>
      UsersService.registerUser({ requestBody: data }),

    onSuccess: () => {
      navigate({ to: "/login" })
    },
    onError: (err: ApiError) => {
      handleError(err)
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] })
    },
  })

  const { showSuccessToast } = useCustomToast()

  const login = async (data: AccessToken) => {
    const response = await LoginService.loginAccessToken({
      formData: data,
    })
    // The generated type is loose (unknown map). Extract and validate token safely.
    const resAny = response as any
    // Prefer access_token but fall back to token if backend shape changes
    const token = (resAny?.access_token ?? resAny?.token) as string | undefined
    if (!token) {
      throw new Error("Login succeeded but no access_token was returned by the server")
    }
    localStorage.setItem("access_token", token)
    // Proactively refresh current user cache so UI reflects logged-in state immediately
    queryClient.invalidateQueries({ queryKey: ["currentUser"] })
    showSuccessToast("Logged in successfully")
  }

  const loginMutation = useMutation({
    mutationFn: login,
    onSuccess: () => {
      navigate({ to: "/" })
    },
    onError: (err: ApiError) => {
      handleError(err)
    },
  })

  const logout = () => {
    localStorage.removeItem("access_token")
    // Immediately clear cached user so UI updates without manual refresh
    queryClient.setQueryData(["currentUser"], null)
    // Optionally, also invalidate to propagate to any listeners
    queryClient.invalidateQueries({ queryKey: ["currentUser"] })
    // Navigate back to dashboard after logout
    navigate({ to: "/" })
  }

  return {
    signUpMutation,
    loginMutation,
    logout,
    user,
    error,
    isLoading,
    resetError: () => setError(null),
  }
}

export { isLoggedIn }
export default useAuth
