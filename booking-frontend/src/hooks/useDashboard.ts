import { useQuery } from "@tanstack/react-query"
import { dashboardApi } from "@/services/dashboardApi"

export function useAdminStats() {
  return useQuery({ queryKey: ["dashboard", "admin", "stats"], queryFn: dashboardApi.getAdminStats })
}
export function useAdminRecentBookings() {
  return useQuery({ queryKey: ["dashboard", "admin", "recent"], queryFn: dashboardApi.getAdminRecentBookings })
}
export function useStudentStats() {
  return useQuery({ queryKey: ["dashboard", "student", "stats"], queryFn: dashboardApi.getStudentStats })
}
