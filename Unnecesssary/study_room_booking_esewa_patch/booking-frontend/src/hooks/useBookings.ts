import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { bookingApi } from "@/services/bookingApi"
import type { BookingFilters, BookingStatus, CreateBookingPayload } from "@/types"

export const bookingKeys = {
  all: ["bookings"] as const,
  my: (filters: BookingFilters) => [...bookingKeys.all, "my", filters] as const,
  admin: (filters: BookingFilters) => [...bookingKeys.all, "admin", filters] as const,
  detail: (id: string) => [...bookingKeys.all, "detail", id] as const,
  availability: (roomId: string, date: string) =>
    [...bookingKeys.all, "availability", roomId, date] as const,
}

export function useMyBookings(filters: BookingFilters = {}) {
  return useQuery({
    queryKey: bookingKeys.my(filters),
    queryFn: () => bookingApi.getMy(filters),
    placeholderData: (previous) => previous,
  })
}

export function useAdminBookings(filters: BookingFilters = {}) {
  return useQuery({
    queryKey: bookingKeys.admin(filters),
    queryFn: () => bookingApi.getAdmin(filters),
    placeholderData: (previous) => previous,
  })
}

export function useBooking(id: string) {
  return useQuery({
    queryKey: bookingKeys.detail(id),
    queryFn: () => bookingApi.getById(id),
    enabled: Boolean(id),
  })
}

export function useAvailability(roomId: string, date: string) {
  return useQuery({
    queryKey: bookingKeys.availability(roomId, date),
    queryFn: () => bookingApi.getAvailability(roomId, date),
    enabled: Boolean(roomId && date),
  })
}

export function useCreateBooking() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: CreateBookingPayload) => bookingApi.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: bookingKeys.all })
      toast.success("Booking request sent to the room administrator")
    },
    onError: (error: Error) => toast.error(error.message),
  })
}

export function useUpdateBookingStatus() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      id,
      status,
      cancellationReason,
    }: {
      id: string
      status: Extract<BookingStatus, "confirmed" | "cancelled">
      cancellationReason?: string
    }) => bookingApi.updateStatus(id, status, cancellationReason),
    onSuccess: (_booking, variables) => {
      queryClient.invalidateQueries({ queryKey: bookingKeys.all })
      toast.success(variables.status === "confirmed" ? "Booking confirmed" : "Booking cancelled")
    },
    onError: (error: Error) => toast.error(error.message),
  })
}
export function useMarkBookingPaid() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => bookingApi.markPaid(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: bookingKeys.all })
      toast.success("Payment marked as received")
    },
    onError: (error: Error) => toast.error(error.message),
  })
}
