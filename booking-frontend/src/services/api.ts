import axios from "axios"

export const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:4002/api"
export const SERVER_URL = API_URL.replace(/\/api\/?$/, "")

const api = axios.create({
  baseURL: API_URL,
  headers: { "Content-Type": "application/json" },
  timeout: 15000,
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token")
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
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
