import { SERVER_URL } from "@/services/api"
import type { BookingStatus, RoomType } from "@/types"

export function roomTypeLabel(type?: RoomType): string {
  if (!type) return "Study Room"

  return {
    individual: "Individual",
    group: "Group Study",
    "computer-lab": "Computer Lab",
    presentation: "Presentation",
  }[type]
}

export function formatDateTime(value: string): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return "Invalid date"

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date)
}

export function formatDate(value: string): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return "Invalid date"

  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(date)
}

export function durationHours(start: string, end: string): number {
  const startTime = new Date(start).getTime()
  const endTime = new Date(end).getTime()

  if (Number.isNaN(startTime) || Number.isNaN(endTime)) return 0

  return Math.round(((endTime - startTime) / 3_600_000) * 10) / 10
}

export function roomImageUrl(
  room: { images?: string[] } | null | undefined,
  index = 0
): string | undefined {
  const image = room?.images?.[index]

  return image
    ? `${SERVER_URL}/uploads/study-rooms/${encodeURIComponent(image)}`
    : undefined
}

export function statusVariant(
  status: BookingStatus
): "default" | "secondary" | "destructive" | "outline" {
  if (status === "confirmed") return "default"
  if (status === "cancelled") return "destructive"
  if (status === "completed") return "secondary"
  return "outline"
}
