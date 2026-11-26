import { SERVER_URL } from "@/services/api"
import type { BookingStatus, Room, RoomType } from "@/types"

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

  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(
    date
  )
}

export function durationHours(start: string, end: string): number {
  const startMs = new Date(start).getTime()
  const endMs = new Date(end).getTime()
  if (Number.isNaN(startMs) || Number.isNaN(endMs)) return 0

  return Math.round(((endMs - startMs) / 3_600_000) * 10) / 10
}

export function roomImageUrl(
  room: Pick<Room, "images"> | null | undefined,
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
