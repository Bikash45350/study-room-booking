import api, { API_URL } from "./api"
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

async function waitForStudyApi() {
  if (!import.meta.env.PROD || !API_URL.startsWith("https://")) return

  const healthUrl = API_URL.replace(/\/$/, "") + "/health"
  const controller = new AbortController()
  const deadline = Date.now() + 65000
  const timeout = setTimeout(() => controller.abort(), 65000)

  try {
    while (!controller.signal.aborted && Date.now() < deadline) {
      // A public GET can wake the API before we send any account information.
      const response = await fetch(healthUrl, {
        headers: { Accept: "application/json" },
        cache: "no-store",
        credentials: "omit",
        signal: controller.signal,
      }).catch(() => null)

      if (response?.ok) {
        const health = await response.json().catch(() => null)
        if (health?.status === "ok") return
      }

      const remaining = deadline - Date.now()
      if (remaining > 0 && !controller.signal.aborted) {
        await new Promise((resolve) => setTimeout(resolve, Math.min(1500, remaining)))
      }
    }
  } finally {
    clearTimeout(timeout)
  }

  throw new Error("StudySpace is taking longer to start. Give it a moment, then try again.")
}

export const authApi = {
  async login(payload: { email: string; password: string }): Promise<AuthResponse> {
    await waitForStudyApi()
    const { data } = await api.post<{ data: AuthResponse }>("/auth/login", payload)
    return data.data
  },
  async register(payload: RegisterPayload): Promise<AuthResponse> {
    await waitForStudyApi()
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
