import { Link } from "react-router-dom"
import {
  Building2,
  CalendarClock,
  CheckCircle2,
  CreditCard,
  Users,
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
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
  const paymentMethod = booking.paymentMethod || "cod"
  const paymentStatus = booking.totalPrice === 0
    ? "paid"
    : booking.paymentStatus || "pending"
  const canConfirm =
    booking.status === "pending" &&
    (paymentMethod !== "esewa" || paymentStatus === "paid")

  const detailLink = admin
    ? `/admin/bookings/${booking._id}`
    : `/bookings/${booking._id}`

  const confirmBooking = () => {
    updateStatus.mutate({
      id: booking._id,
      status: "confirmed",
    })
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
                {room?.title || "Room unavailable"}
              </h3>
              <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
                <Building2 className="size-4" />
                {room
                  ? `${room.building} · ${room.roomNumber}`
                  : "Room information is unavailable"}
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
              {booking.attendees} attendee{booking.attendees === 1 ? "" : "s"} ·{" "}
              {durationHours(booking.startTime, booking.endTime)} hr
            </p>
          </div>

          {admin && booking.student && (
            <p className="text-sm">
              <span className="text-muted-foreground">Student:</span>{" "}
              {booking.student.name}{" "}
              {booking.student.studentId ? `(${booking.student.studentId})` : ""}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <Badge variant="outline" className="gap-1.5">
              <CreditCard className="size-3" />
              {booking.totalPrice === 0
                ? "No payment required"
                : paymentMethod === "esewa"
                  ? "eSewa"
                  : "Pay at desk"}
            </Badge>
            {booking.totalPrice > 0 && (
              <Badge
                variant={paymentStatus === "paid" ? "default" : paymentStatus === "failed" ? "destructive" : "secondary"}
                className="capitalize"
              >
                {paymentStatus}
              </Badge>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-3">
            <span className="font-medium">
              {booking.totalPrice === 0 ? "Free" : `Rs ${booking.totalPrice}`}
            </span>

            <div className="flex flex-wrap gap-2">
              {admin && canConfirm && (
                <Button
                  size="sm"
                  onClick={confirmBooking}
                  disabled={updateStatus.isPending}
                  className="bg-emerald-600 hover:bg-emerald-700"
                >
                  <CheckCircle2 className="mr-2 size-4" />
                  {updateStatus.isPending ? "Confirming..." : "Confirm booking"}
                </Button>
              )}

              {admin && booking.status === "pending" && paymentMethod === "esewa" && paymentStatus !== "paid" && (
                <span className="self-center text-xs text-amber-600">
                  Awaiting eSewa payment
                </span>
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
