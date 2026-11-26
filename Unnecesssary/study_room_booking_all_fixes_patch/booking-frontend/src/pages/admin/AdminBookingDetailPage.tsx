import { Link, useNavigate, useParams } from "react-router-dom"
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  CalendarClock,
  GraduationCap,
  Mail,
  Phone,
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

export function AdminBookingDetailPage() {
  const { id = "" } = useParams()
  const navigate = useNavigate()
  const { data: booking, isLoading, isError, error, refetch } = useBooking(id)
  const updateStatus = useUpdateBookingStatus()

  if (isLoading) return <Skeleton className="h-[600px] rounded-2xl" />

  if (isError) {
    return (
      <div className="rounded-2xl border border-destructive/40 bg-destructive/5 py-16 text-center">
        <AlertCircle className="mx-auto size-10 text-destructive" />
        <h2 className="mt-4 text-xl font-semibold">
          Booking details could not be loaded
        </h2>
        <p className="mx-auto mt-2 max-w-xl text-sm text-muted-foreground">
          {error instanceof Error ? error.message : "Unexpected server error"}
        </p>
        <div className="mt-5 flex justify-center gap-3">
          <Button variant="outline" onClick={() => refetch()}>
            Try again
          </Button>
          <Button asChild>
            <Link to="/admin/bookings">Back to requests</Link>
          </Button>
        </div>
      </div>
    )
  }

  if (!booking) {
    return <div className="py-20 text-center">Booking not found.</div>
  }

  const room = booking.room
  const student = booking.student

  if (!room || !student) {
    return (
      <div className="rounded-2xl border border-dashed py-20 text-center">
        <AlertCircle className="mx-auto size-10 text-muted-foreground" />
        <h2 className="mt-4 text-xl font-semibold">
          Incomplete booking record
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The linked room or student account no longer exists.
        </p>
        <Button asChild variant="outline" className="mt-5">
          <Link to="/admin/bookings">Back to requests</Link>
        </Button>
      </div>
    )
  }

  const confirm = async () => {
    try {
      await updateStatus.mutateAsync({
        id: booking._id,
        status: "confirmed",
      })
      navigate("/admin/bookings")
    } catch {
      // The mutation hook displays the server message in a toast.
    }
  }

  const cancel = async () => {
    const reason = window.prompt(
      "Reason for cancellation:",
      "Room unavailable"
    )
    if (reason === null) return

    try {
      await updateStatus.mutateAsync({
        id: booking._id,
        status: "cancelled",
        cancellationReason: reason,
      })
      navigate("/admin/bookings")
    } catch {
      // The mutation hook displays the server message in a toast.
    }
  }

  return (
    <div>
      <Button asChild variant="ghost" className="mb-4 -ml-3">
        <Link to="/admin/bookings">
          <ArrowLeft className="mr-2 size-4" />
          Back to requests
        </Link>
      </Button>

      <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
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
                    {room.building} · {room.roomNumber}
                  </p>
                </div>
                <StatusBadge status={booking.status} />
              </div>
            </CardContent>
          </Card>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Student information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-sm">
                <p className="flex items-center gap-3">
                  <GraduationCap className="size-4 text-indigo-600" />
                  <span>
                    <strong>{student.name}</strong>
                    <br />
                    <span className="text-muted-foreground">
                      {student.studentId || "No student ID"}{" "}
                      {student.department ? `· ${student.department}` : ""}
                    </span>
                  </span>
                </p>
                <p className="flex items-center gap-3">
                  <Mail className="size-4 text-indigo-600" />
                  {student.email}
                </p>
                <p className="flex items-center gap-3">
                  <Phone className="size-4 text-indigo-600" />
                  {student.phone || "No phone number"}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Session information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-sm">
                <p className="flex items-start gap-3">
                  <CalendarClock className="mt-0.5 size-4 text-indigo-600" />
                  <span>
                    {formatDateTime(booking.startTime)}
                    <br />
                    <span className="text-muted-foreground">
                      to {formatDateTime(booking.endTime)}
                    </span>
                  </span>
                </p>
                <p className="flex items-center gap-3">
                  <Users className="size-4 text-indigo-600" />
                  {booking.attendees} attendees ·{" "}
                  {durationHours(booking.startTime, booking.endTime)} hours
                </p>
                <div>
                  <p className="font-medium">Purpose</p>
                  <p className="mt-1 text-muted-foreground">
                    {booking.purpose}
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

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
            <CardTitle>Request actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Total</span>
              <span className="font-semibold">
                {booking.totalPrice === 0
                  ? "Free"
                  : `Rs ${booking.totalPrice}`}
              </span>
            </div>

            {booking.status === "pending" && (
              <>
                <Button
                  className="w-full bg-emerald-600 hover:bg-emerald-700"
                  onClick={confirm}
                  disabled={updateStatus.isPending}
                >
                  {updateStatus.isPending
                    ? "Confirming..."
                    : "Confirm booking"}
                </Button>
                <Button
                  variant="destructive"
                  className="w-full"
                  onClick={cancel}
                  disabled={updateStatus.isPending}
                >
                  Cancel request
                </Button>
              </>
            )}

            {booking.status === "confirmed" && (
              <Button
                variant="destructive"
                className="w-full"
                onClick={cancel}
                disabled={updateStatus.isPending}
              >
                Cancel confirmed booking
              </Button>
            )}

            <Button asChild variant="outline" className="w-full">
              <Link to={`/rooms/${room._id}`}>View public room page</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
