import api from "./api"
import type { AuthResponse, User, UserRole } from "@/types"

export interface RegisterPayload {
  name: string
  email: string
  password: string
  phone: string
  role: UserRole
  studentId?: string
  department?: string
}

export const authApi = {
  async login(payload: { email: string; password: string }): Promise<AuthResponse> {
    const { data } = await api.post<{ data: AuthResponse }>("/auth/login", payload)
    return data.data
  },
  async register(payload: RegisterPayload): Promise<AuthResponse> {
    const { data } = await api.post<{ data: AuthResponse }>("/auth/register", payload)
    return data.data
  },
  async getMe(): Promise<User> {
    const { data } = await api.get<{ data: User }>("/auth/me")
    return data.data
  },
  async updateProfile(payload: Partial<Pick<User, "name" | "phone" | "studentId" | "department">>): Promise<User> {
    const { data } = await api.put<{ data: User }>("/auth/profile", payload)
    return data.data
  },
  async forgotPassword(email: string): Promise<string> {
    const { data } = await api.post<{ message: string }>("/auth/forgot-password", { email })
    return data.message
  },
  async resetPassword(payload: { email: string; otp: string; newPassword: string }): Promise<string> {
    const { data } = await api.post<{ message: string }>("/auth/reset-password", payload)
    return data.message
  },
  async changePassword(payload: { currentPassword: string; newPassword: string }): Promise<string> {
    const { data } = await api.post<{ message: string }>("/auth/change-password", payload)
    return data.message
  },
  async sendVerificationCode(): Promise<string> {
    const { data } = await api.post<{ message: string }>("/auth/send-email-verify-otp")
    return data.message
  },
  async verifyEmail(otp: string): Promise<string> {
    const { data } = await api.post<{ message: string }>("/auth/verify-email", { otp })
    return data.message
  },
}
