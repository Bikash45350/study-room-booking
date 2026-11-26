import { useEffect } from "react"
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom"
import { toast } from "sonner"
import {
  ArrowLeft,
  Building2,
  CalendarClock,
  CheckCircle2,
  Clock3,
  CreditCard,
  FileText,
  Users,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { StatusBadge } from "@/components/bookings/StatusBadge"
import { RoomVisual } from "@/components/rooms/RoomVisual"
import { useBooking, useUpdateBookingStatus } from "@/hooks/useBookings"
import { useInitiateEsewaPayment } from "@/hooks/usePayments"
import { durationHours, formatDateTime } from "@/lib/format"

export function BookingDetailPage() {
  const { id = "" } = useParams()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const { data: booking, isLoading } = useBooking(id)
  const updateStatus = useUpdateBookingStatus()
  const initiateEsewa = useInitiateEsewaPayment()

  useEffect(() => {
    const outcome = searchParams.get("payment")
    if (outcome === "success") {
      toast.success("eSewa payment received. The booking is waiting for administrator confirmation.")
    } else if (outcome === "failed") {
      toast.error("The eSewa payment did not complete. You can try again below.")
    }

    if (outcome) {
      const next = new URLSearchParams(searchParams)
      next.delete("payment")
      setSearchParams(next, { replace: true })
    }
  }, [searchParams, setSearchParams])

  if (isLoading) {
    return <div className="mx-auto max-w-5xl px-4 py-8"><Skeleton className="h-[520px] rounded-2xl" /></div>
  }
  if (!booking) return <div className="py-20 text-center">Booking not found.</div>

  const isPaidEsewa = booking.paymentMethod === "esewa" && booking.paymentStatus === "paid"
  const canCancel = booking.status === "pending" && !isPaidEsewa

  const cancel = async () => {
    await updateStatus.mutateAsync({
      id: booking._id,
      status: "cancelled",
      cancellationReason: "Cancelled by student",
    })
    navigate("/bookings")
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <Button asChild variant="ghost" className="mb-5 -ml-3"><Link to="/bookings"><ArrowLeft className="mr-2 size-4" />Back to bookings</Link></Button>
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-6">
          <Card className="overflow-hidden py-0">
            <div className="h-72"><RoomVisual room={booking.room} /></div>
            <CardContent className="p-6">
              <div className="flex flex-wrap items-start justify-between gap-3"><div><h1 className="text-2xl font-bold">{booking.room.title}</h1><p className="mt-2 flex items-center gap-2 text-muted-foreground"><Building2 className="size-4" />{booking.room.building} · {booking.room.floor} · {booking.room.roomNumber}</p></div><StatusBadge status={booking.status} /></div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Booking details</CardTitle></CardHeader>
            <CardContent className="grid gap-5 sm:grid-cols-2">
              <div className="flex gap-3"><CalendarClock className="mt-0.5 size-5 text-indigo-600" /><div><p className="text-sm font-medium">Start</p><p className="text-sm text-muted-foreground">{formatDateTime(booking.startTime)}</p></div></div>
              <div className="flex gap-3"><Clock3 className="mt-0.5 size-5 text-indigo-600" /><div><p className="text-sm font-medium">End</p><p className="text-sm text-muted-foreground">{formatDateTime(booking.endTime)}</p></div></div>
              <div className="flex gap-3"><Users className="mt-0.5 size-5 text-indigo-600" /><div><p className="text-sm font-medium">Attendees</p><p className="text-sm text-muted-foreground">{booking.attendees} · {durationHours(booking.startTime, booking.endTime)} hours</p></div></div>
              <div className="flex gap-3"><FileText className="mt-0.5 size-5 text-indigo-600" /><div><p className="text-sm font-medium">Purpose</p><p className="text-sm text-muted-foreground">{booking.purpose}</p></div></div>
            </CardContent>
          </Card>

          {booking.cancellationReason && <Card><CardHeader><CardTitle>Cancellation reason</CardTitle></CardHeader><CardContent><p className="text-sm text-muted-foreground">{booking.cancellationReason}</p></CardContent></Card>}
        </div>

        <Card className="h-fit">
          <CardHeader><CardTitle>Summary</CardTitle></CardHeader>
          <CardContent className="space-y-4 text-sm">
            <div className="flex justify-between"><span className="text-muted-foreground">Status</span><StatusBadge status={booking.status} /></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Duration</span><span>{durationHours(booking.startTime, booking.endTime)} hours</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Payment method</span><span>{booking.totalPrice === 0 ? "No payment" : booking.paymentMethod === "esewa" ? "eSewa" : "Pay at desk"}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Payment status</span><span className="capitalize">{booking.totalPrice === 0 ? "paid" : booking.paymentStatus}</span></div>
            <div className="flex justify-between border-t pt-4 text-base font-semibold"><span>Total</span><span>{booking.totalPrice === 0 ? "Free" : `Rs ${booking.totalPrice}`}</span></div>

            {booking.paymentMethod === "esewa" && booking.totalPrice > 0 && booking.paymentStatus !== "paid" && booking.status === "pending" && (
              <Button
                className="w-full bg-[#60bb46] text-white hover:bg-[#4fa33b]"
                onClick={() => initiateEsewa.mutate(booking._id)}
                disabled={initiateEsewa.isPending}
              >
                <CreditCard className="mr-2 size-4" />
                {initiateEsewa.isPending
                  ? "Redirecting to eSewa..."
                  : booking.paymentStatus === "failed"
                    ? "Retry eSewa payment"
                    : "Pay with eSewa"}
              </Button>
            )}

            {booking.paymentMethod === "esewa" && booking.paymentStatus === "paid" && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300">
                <p className="flex items-center gap-2 font-medium"><CheckCircle2 className="size-4" />Paid through eSewa</p>
                {booking.transactionId && <p className="mt-1 break-all text-xs">Reference: {booking.transactionId}</p>}
                {booking.status === "pending" && <p className="mt-2 text-xs">The administrator still needs to confirm the booking request.</p>}
              </div>
            )}

            {booking.paymentMethod === "cod" && booking.totalPrice > 0 && (
              <p className="rounded-xl bg-muted/60 p-3 text-xs text-muted-foreground">Pay at the study-room desk. The administrator can mark the payment as received after confirmation.</p>
            )}

            {canCancel && <Button variant="destructive" className="w-full" onClick={cancel} disabled={updateStatus.isPending}>Cancel request</Button>}
            {isPaidEsewa && booking.status === "pending" && <p className="text-xs text-muted-foreground">For cancellation after eSewa payment, contact the administrator because refunds are not automatic.</p>}
            <Button asChild variant="outline" className="w-full"><Link to={`/rooms/${booking.room._id}`}>View room</Link></Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
