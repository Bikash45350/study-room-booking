import { Link } from "react-router-dom"
import {
  Building2,
  CalendarClock,
  CheckCircle2,
  DoorOpen,
  Users,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { RoomVisual } from "@/components/rooms/RoomVisual"
import { StatusBadge } from "./StatusBadge"
import { durationHours, formatDateTime } from "@/lib/format"
import { useUpdateBookingStatus } from "@/hooks/useBookings"
import type { Booking } from "@/types"

export function BookingCard({
  booking,
  admin = false,
}: {
  booking: Booking
  admin?: boolean
}) {
  const updateStatus = useUpdateBookingStatus()
  const room = booking.room
  const student = booking.student
  const detailLink = admin
    ? `/admin/bookings/${booking._id}`
    : `/bookings/${booking._id}`

  const confirmBooking = async () => {
    try {
      await updateStatus.mutateAsync({
        id: booking._id,
        status: "confirmed",
      })
    } catch {
      // The mutation hook displays the server message in a toast.
    }
  }

  return (
    <Card className="overflow-hidden py-0">
      <CardContent className="grid gap-0 p-0 sm:grid-cols-[180px_1fr]">
        <div className="h-44 sm:h-full">
          <RoomVisual room={room} />
        </div>

        <div className="space-y-4 p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="text-lg font-semibold">
                {room?.title || "Room no longer available"}
              </h3>
              <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
                {room ? (
                  <>
                    <Building2 className="size-4" />
                    {room.building} · {room.roomNumber}
                  </>
                ) : (
                  <>
                    <DoorOpen className="size-4" />
                    The room record has been removed
                  </>
                )}
              </p>
            </div>
            <StatusBadge status={booking.status} />
          </div>

          <div className="grid gap-2 text-sm sm:grid-cols-2">
            <p className="flex items-center gap-2 text-muted-foreground">
              <CalendarClock className="size-4" />
              {formatDateTime(booking.startTime)}
            </p>
            <p className="flex items-center gap-2 text-muted-foreground">
              <Users className="size-4" />
              {booking.attendees} attendee
              {booking.attendees === 1 ? "" : "s"} ·{" "}
              {durationHours(booking.startTime, booking.endTime)} hr
            </p>
          </div>

          {admin && student && (
            <p className="text-sm">
              <span className="text-muted-foreground">Student:</span>{" "}
              {student.name}{" "}
              {student.studentId ? `(${student.studentId})` : ""}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-3">
            <span className="font-medium">
              {booking.totalPrice === 0
                ? "Free"
                : `Rs ${booking.totalPrice}`}
            </span>

            <div className="flex flex-wrap gap-2">
              {admin && room && booking.status === "pending" && (
                <Button
                  size="sm"
                  className="bg-emerald-600 hover:bg-emerald-700"
                  onClick={confirmBooking}
                  disabled={updateStatus.isPending}
                >
                  <CheckCircle2 className="mr-1.5 size-4" />
                  {updateStatus.isPending
                    ? "Confirming..."
                    : "Confirm booking"}
                </Button>
              )}

              <Button asChild variant="outline" size="sm">
                <Link to={detailLink}>View details</Link>
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
