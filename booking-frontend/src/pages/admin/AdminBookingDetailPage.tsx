import { Link, useNavigate, useParams } from "react-router-dom"
import {
  ArrowLeft,
  Building2,
  CalendarClock,
  CheckCircle2,
  CreditCard,
  GraduationCap,
  Mail,
  Phone,
  Users,
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { StatusBadge } from "@/components/bookings/StatusBadge"
import { RoomVisual } from "@/components/rooms/RoomVisual"
import {
  useBooking,
  useMarkBookingPaid,
  useUpdateBookingStatus,
} from "@/hooks/useBookings"
import { durationHours, formatDateTime } from "@/lib/format"

export function AdminBookingDetailPage() {
  const { id = "" } = useParams()
  const navigate = useNavigate()
  const { data: booking, isLoading } = useBooking(id)
  const updateStatus = useUpdateBookingStatus()
  const markPaid = useMarkBookingPaid()

  if (isLoading) return <Skeleton className="h-[600px] rounded-2xl" />
  if (!booking) return <div className="py-20 text-center">Booking not found.</div>

  const paymentMethod = booking.paymentMethod || "cod"
  const paymentStatus = booking.totalPrice === 0
    ? "paid"
    : booking.paymentStatus || "pending"
  const canConfirm =
    booking.status === "pending" &&
    (paymentMethod !== "esewa" || paymentStatus === "paid")

  const confirm = async () => {
    await updateStatus.mutateAsync({ id: booking._id, status: "confirmed" })
  }

  const cancel = async () => {
    const defaultReason = paymentMethod === "esewa" && paymentStatus === "paid"
      ? "Booking cancelled; eSewa refund must be handled manually"
      : "Room unavailable"
    const reason = window.prompt("Reason for cancellation:", defaultReason)
    if (reason === null) return
    await updateStatus.mutateAsync({
      id: booking._id,
      status: "cancelled",
      cancellationReason: reason,
    })
    navigate("/admin/bookings")
  }

  return (
    <div>
      <Button asChild variant="ghost" className="mb-4 -ml-3"><Link to="/admin/bookings"><ArrowLeft className="mr-2 size-4" />Back to requests</Link></Button>
      <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          <Card className="overflow-hidden py-0">
            <div className="h-72"><RoomVisual room={booking.room} /></div>
            <CardContent className="p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h1 className="text-2xl font-bold">{booking.room.title}</h1>
                  <p className="mt-2 flex items-center gap-2 text-muted-foreground"><Building2 className="size-4" />{booking.room.building} · {booking.room.roomNumber}</p>
                </div>
                <StatusBadge status={booking.status} />
              </div>
            </CardContent>
          </Card>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader><CardTitle>Student information</CardTitle></CardHeader>
              <CardContent className="space-y-4 text-sm">
                <p className="flex items-center gap-3"><GraduationCap className="size-4 text-indigo-600" /><span><strong>{booking.student.name}</strong><br /><span className="text-muted-foreground">{booking.student.studentId || "No student ID"} {booking.student.department ? `· ${booking.student.department}` : ""}</span></span></p>
                <p className="flex items-center gap-3"><Mail className="size-4 text-indigo-600" />{booking.student.email}</p>
                <p className="flex items-center gap-3"><Phone className="size-4 text-indigo-600" />{booking.student.phone}</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle>Session information</CardTitle></CardHeader>
              <CardContent className="space-y-4 text-sm">
                <p className="flex items-start gap-3"><CalendarClock className="mt-0.5 size-4 text-indigo-600" /><span>{formatDateTime(booking.startTime)}<br /><span className="text-muted-foreground">to {formatDateTime(booking.endTime)}</span></span></p>
                <p className="flex items-center gap-3"><Users className="size-4 text-indigo-600" />{booking.attendees} attendees · {durationHours(booking.startTime, booking.endTime)} hours</p>
                <div><p className="font-medium">Purpose</p><p className="mt-1 text-muted-foreground">{booking.purpose}</p></div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader><CardTitle>Payment information</CardTitle></CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="outline" className="gap-1.5"><CreditCard className="size-3" />{booking.totalPrice === 0 ? "No payment required" : paymentMethod === "esewa" ? "eSewa" : "Pay at desk"}</Badge>
                <Badge variant={paymentStatus === "paid" ? "default" : paymentStatus === "failed" ? "destructive" : "secondary"} className="capitalize">{paymentStatus}</Badge>
              </div>
              <div className="flex justify-between"><span className="text-muted-foreground">Amount</span><span className="font-semibold">{booking.totalPrice === 0 ? "Free" : `Rs ${booking.totalPrice}`}</span></div>
              {booking.transactionId && <div><p className="text-muted-foreground">eSewa transaction reference</p><p className="mt-1 break-all font-mono text-xs">{booking.transactionId}</p></div>}
              {paymentMethod === "esewa" && paymentStatus !== "paid" && <p className="rounded-xl bg-amber-50 p-3 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300">The student must complete the eSewa payment before this booking can be confirmed.</p>}
              {paymentMethod === "esewa" && paymentStatus === "paid" && <p className="flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300"><CheckCircle2 className="size-4" />Payment verified by eSewa. You may confirm the request.</p>}
              {paymentMethod === "esewa" && paymentStatus === "paid" && booking.status === "cancelled" && <p className="text-xs text-destructive">Cancelling in StudySpace does not automatically refund eSewa. Handle the refund separately.</p>}
            </CardContent>
          </Card>

          {booking.cancellationReason && <Card><CardHeader><CardTitle>Cancellation reason</CardTitle></CardHeader><CardContent><p className="text-sm text-muted-foreground">{booking.cancellationReason}</p></CardContent></Card>}
        </div>

        <Card className="h-fit">
          <CardHeader><CardTitle>Request actions</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between text-sm"><span className="text-muted-foreground">Total</span><span className="font-semibold">{booking.totalPrice === 0 ? "Free" : `Rs ${booking.totalPrice}`}</span></div>

            {canConfirm && <Button className="w-full bg-emerald-600 hover:bg-emerald-700" onClick={confirm} disabled={updateStatus.isPending}>Confirm booking</Button>}
            {booking.status === "pending" && paymentMethod === "esewa" && paymentStatus !== "paid" && <Button className="w-full" disabled>Awaiting eSewa payment</Button>}

            {paymentMethod === "cod" && booking.totalPrice > 0 && paymentStatus !== "paid" && ["confirmed", "completed"].includes(booking.status) && (
              <Button
                className="w-full"
                variant="outline"
                onClick={() => markPaid.mutate(booking._id)}
                disabled={markPaid.isPending}
              >
                {markPaid.isPending ? "Saving..." : "Mark desk payment received"}
              </Button>
            )}

            {booking.status === "pending" && <Button variant="destructive" className="w-full" onClick={cancel} disabled={updateStatus.isPending}>Cancel request</Button>}
            {booking.status === "confirmed" && <Button variant="destructive" className="w-full" onClick={cancel} disabled={updateStatus.isPending}>Cancel confirmed booking</Button>}
            <Button asChild variant="outline" className="w-full"><Link to={`/rooms/${booking.room._id}`}>View public room page</Link></Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
