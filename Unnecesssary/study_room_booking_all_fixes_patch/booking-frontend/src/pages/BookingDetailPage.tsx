import { Link, useNavigate, useParams } from "react-router-dom"
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  CalendarClock,
  Clock3,
  FileText,
  Users,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { StatusBadge } from "@/components/bookings/StatusBadge"
import { RoomVisual } from "@/components/rooms/RoomVisual"
import {
  useBooking,
  useUpdateBookingStatus,
} from "@/hooks/useBookings"
import { durationHours, formatDateTime } from "@/lib/format"

export function BookingDetailPage() {
  const { id = "" } = useParams()
  const navigate = useNavigate()
  const { data: booking, isLoading, isError, error } = useBooking(id)
  const updateStatus = useUpdateBookingStatus()

  if (isLoading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-8">
        <Skeleton className="h-[520px] rounded-2xl" />
      </div>
    )
  }

  if (isError) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <AlertCircle className="mx-auto size-10 text-destructive" />
        <h1 className="mt-4 text-2xl font-bold">
          Booking could not be loaded
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {error instanceof Error ? error.message : "Unexpected server error"}
        </p>
        <Button asChild variant="outline" className="mt-5">
          <Link to="/bookings">Back to bookings</Link>
        </Button>
      </div>
    )
  }

  if (!booking || !booking.room) {
    return (
      <div className="py-20 text-center">
        This booking or its room is no longer available.
      </div>
    )
  }

  const room = booking.room

  const cancel = async () => {
    try {
      await updateStatus.mutateAsync({
        id: booking._id,
        status: "cancelled",
        cancellationReason: "Cancelled by student",
      })
      navigate("/bookings")
    } catch {
      // The mutation hook displays the server message in a toast.
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <Button asChild variant="ghost" className="mb-5 -ml-3">
        <Link to="/bookings">
          <ArrowLeft className="mr-2 size-4" />
          Back to bookings
        </Link>
      </Button>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-6">
          <Card className="overflow-hidden py-0">
            <div className="h-72">
              <RoomVisual room={room} />
            </div>
            <CardContent className="p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h1 className="text-2xl font-bold">{room.title}</h1>
                  <p className="mt-2 flex items-center gap-2 text-muted-foreground">
                    <Building2 className="size-4" />
                    {room.building} · {room.floor} · {room.roomNumber}
                  </p>
                </div>
                <StatusBadge status={booking.status} />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Booking details</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-5 sm:grid-cols-2">
              <div className="flex gap-3">
                <CalendarClock className="mt-0.5 size-5 text-indigo-600" />
                <div>
                  <p className="text-sm font-medium">Start</p>
                  <p className="text-sm text-muted-foreground">
                    {formatDateTime(booking.startTime)}
                  </p>
                </div>
              </div>
              <div className="flex gap-3">
                <Clock3 className="mt-0.5 size-5 text-indigo-600" />
                <div>
                  <p className="text-sm font-medium">End</p>
                  <p className="text-sm text-muted-foreground">
                    {formatDateTime(booking.endTime)}
                  </p>
                </div>
              </div>
              <div className="flex gap-3">
                <Users className="mt-0.5 size-5 text-indigo-600" />
                <div>
                  <p className="text-sm font-medium">Attendees</p>
                  <p className="text-sm text-muted-foreground">
                    {booking.attendees} ·{" "}
                    {durationHours(booking.startTime, booking.endTime)} hours
                  </p>
                </div>
              </div>
              <div className="flex gap-3">
                <FileText className="mt-0.5 size-5 text-indigo-600" />
                <div>
                  <p className="text-sm font-medium">Purpose</p>
                  <p className="text-sm text-muted-foreground">
                    {booking.purpose}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {booking.cancellationReason && (
            <Card>
              <CardHeader>
                <CardTitle>Cancellation reason</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  {booking.cancellationReason}
                </p>
              </CardContent>
            </Card>
          )}
        </div>

        <Card className="h-fit">
          <CardHeader>
            <CardTitle>Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Status</span>
              <StatusBadge status={booking.status} />
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Duration</span>
              <span>
                {durationHours(booking.startTime, booking.endTime)} hours
              </span>
            </div>
            <div className="flex justify-between border-t pt-4 text-base font-semibold">
              <span>Total</span>
              <span>
                {booking.totalPrice === 0
                  ? "Free"
                  : `Rs ${booking.totalPrice}`}
              </span>
            </div>

            {booking.status === "pending" && (
              <Button
                variant="destructive"
                className="w-full"
                onClick={cancel}
                disabled={updateStatus.isPending}
              >
                {updateStatus.isPending ? "Cancelling..." : "Cancel request"}
              </Button>
            )}

            <Button asChild variant="outline" className="w-full">
              <Link to={`/rooms/${room._id}`}>View room</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
