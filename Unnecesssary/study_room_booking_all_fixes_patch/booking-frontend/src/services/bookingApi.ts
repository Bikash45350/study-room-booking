import api from "./api"
import type {
  AvailabilitySlot,
  Booking,
  BookingFilters,
  BookingStatus,
  BookingsResponse,
  CreateBookingPayload,
} from "@/types"

export const bookingApi = {
  async create(payload: CreateBookingPayload): Promise<Booking> {
    const { data } = await api.post<{ data: Booking }>("/bookings", payload)
    return data.data
  },
  async getById(id: string): Promise<Booking> {
    const { data } = await api.get<{ data: Booking }>(`/bookings/${id}`)
    return data.data
  },
  async getMy(filters: BookingFilters = {}): Promise<BookingsResponse> {
    const { data } = await api.get<BookingsResponse>("/bookings/my", { params: filters })
    return data
  },
  async getAdmin(filters: BookingFilters = {}): Promise<BookingsResponse> {
    const { data } = await api.get<BookingsResponse>("/bookings/admin", { params: filters })
    return data
  },
  async updateStatus(
    id: string,
    status: Extract<BookingStatus, "confirmed" | "cancelled">,
    cancellationReason?: string
  ): Promise<Booking> {
    const { data } = await api.patch<{ data: Booking }>(`/bookings/${id}/status`, {
      status,
      cancellationReason,
    })
    return data.data
  },
  async getAvailability(roomId: string, date: string): Promise<AvailabilitySlot[]> {
    const localMidnight = new Date(`${date}T00:00:00`)
    const timezoneOffset = Number.isNaN(localMidnight.getTime())
      ? new Date().getTimezoneOffset()
      : localMidnight.getTimezoneOffset()

    const { data } = await api.get<{ data: AvailabilitySlot[] }>(
      `/bookings/availability/${roomId}`,
      { params: { date, timezoneOffset } }
    )
    return data.data
  },
}
