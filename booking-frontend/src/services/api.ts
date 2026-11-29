import axios from "axios"

export const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:4002/api"
export const SERVER_URL = API_URL.replace(/\/api\/?$/, "")

let readyUntil = 0
let readinessCheck: Promise<void> | undefined

async function checkStudyApi() {
  const healthUrl = API_URL.replace(/\/$/, "") + "/health"
  const controller = new AbortController()
  const deadline = Date.now() + 65_000
  const timeout = setTimeout(() => controller.abort(), 65_000)

  try {
    while (!controller.signal.aborted && Date.now() < deadline) {
      const response = await fetch(healthUrl, {
        headers: { Accept: "application/json" },
        cache: "no-store",
        credentials: "omit",
        signal: controller.signal,
      }).catch(() => null)

      if (response?.ok) {
        const health = await response.json().catch(() => null)
        if (health?.status === "ok") {
          readyUntil = Date.now() + 10_000
          return
        }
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

export async function waitForStudyApi() {
  if (!import.meta.env.PROD || !API_URL.startsWith("https://") || Date.now() < readyUntil) return
  readinessCheck ??= checkStudyApi().finally(() => { readinessCheck = undefined })
  await readinessCheck
}

const api = axios.create({
  baseURL: API_URL,
  headers: { "Content-Type": "application/json" },
  timeout: 15000,
})

api.interceptors.request.use(async (config) => {
  await waitForStudyApi()
  const token = localStorage.getItem("token")
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (axios.isAxiosError(error) && ["ERR_NETWORK", "ECONNABORTED", "ETIMEDOUT"].includes(error.code ?? "")) {
      readyUntil = 0
      error.message = "StudySpace could not connect to the server. Check your connection and try again."
    }
    if (error.response?.status === 401) {
      const isAuthPage = ["/login", "/register", "/forgot-password"].includes(
        window.location.pathname
      )
      if (!isAuthPage) {
        localStorage.removeItem("token")
        window.location.href = "/login"
      }
    }
    const fieldMessage = error.response?.data?.errors?.[0]?.message
    const serverMessage = error.response?.data?.message
    error.message = fieldMessage || serverMessage || error.message
    return Promise.reject(error)
  }
)

export default api
