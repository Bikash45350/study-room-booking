import api from "./api"
import type { AdminStats, Booking, StudentStats } from "@/types"

export const dashboardApi = {
  async getAdminStats(): Promise<AdminStats> {
    const { data } = await api.get<{ data: AdminStats }>("/dashboard/admin/stats")
    return data.data
  },
  async getAdminRecentBookings(): Promise<Booking[]> {
    const { data } = await api.get<{ data: Booking[] }>(
      "/dashboard/admin/recent-bookings"
    )
    return data.data
  },
  async getStudentStats(): Promise<StudentStats> {
    const { data } = await api.get<{ data: StudentStats }>(
      "/dashboard/student/stats"
    )
    return data.data
  },
}
