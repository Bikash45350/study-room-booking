import { useEffect } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useNavigate } from "react-router-dom"
import { toast } from "sonner"
import { authApi, type RegisterPayload } from "@/services/authApi"
import { waitForStudyApi } from "@/services/api"
import type { User } from "@/types"

export const authKeys = {
  all: ["auth"] as const,
  user: () => [...authKeys.all, "user"] as const,
}

export function useCurrentUser() {
  return useQuery({
    queryKey: authKeys.user(),
    queryFn: authApi.getMe,
    enabled: Boolean(localStorage.getItem("token")),
    retry: false,
  })
}

function usePrepareAuth() {
  useEffect(() => {
    void waitForStudyApi().catch(() => {})
  }, [])
}

export function useLogin() {
  usePrepareAuth()
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  return useMutation({
    mutationFn: authApi.login,
    networkMode: "always",
    onSuccess: ({ token, user }) => {
      localStorage.setItem("token", token)
      queryClient.setQueryData<User>(authKeys.user(), user)
      toast.success(`Welcome back, ${user.name}!`)
      navigate(user.role === "admin" ? "/admin" : "/dashboard")
    },
  })
}

export function useRegister() {
  usePrepareAuth()
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  return useMutation({
    mutationFn: (payload: RegisterPayload) => authApi.register(payload),
    networkMode: "always",
    onSuccess: ({ token, user }) => {
      localStorage.setItem("token", token)
      queryClient.setQueryData<User>(authKeys.user(), user)
      toast.success(`Welcome to StudySpace, ${user.name}!`)
      navigate(user.role === "admin" ? "/admin" : "/dashboard")
    },
  })
}

export function useLogout() {
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  return () => {
    localStorage.removeItem("token")
    queryClient.clear()
    toast.success("Logged out")
    navigate("/")
  }
}

export function useUpdateProfile() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: authApi.updateProfile,
    onSuccess: (user) => {
      queryClient.setQueryData(authKeys.user(), user)
      toast.success("Profile updated")
    },
    onError: (error: Error) => toast.error(error.message),
  })
}
