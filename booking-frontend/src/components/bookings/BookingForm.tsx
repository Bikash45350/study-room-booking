import { zodResolver } from "@hookform/resolvers/zod"
import { Controller, useForm, type Resolver } from "react-hook-form"
import {
  Link,
  useNavigate,
} from "react-router-dom"
import {
  CalendarClock,
  Clock3,
  CreditCard,
  Users,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"

import { useCurrentUser } from "@/hooks/useAuth"
import {
  useAvailability,
  useCreateBooking,
} from "@/hooks/useBookings"
import { useInitiateEsewaPayment } from "@/hooks/usePayments"

import {
  bookingSchema,
  type BookingFormValues,
} from "@/schemas/forms"
import {
  durationHours,
  formatDateTime,
} from "@/lib/format"
import type { Room } from "@/types"

function localDateTimeMin(): string {
  const now = new Date(Date.now() + 30 * 60 * 1000)
  now.setMinutes(0, 0, 0)
  const offset = now.getTimezoneOffset() * 60_000
  return new Date(now.getTime() - offset).toISOString().slice(0, 16)
}

export function BookingForm({ room }: { room: Room }) {
  const navigate = useNavigate()
  const { data: user } = useCurrentUser()
  const createBooking = useCreateBooking()
  const initiateEsewa = useInitiateEsewaPayment()
  const minDateTime = localDateTimeMin()

  const form = useForm<BookingFormValues>({
    resolver: zodResolver(bookingSchema) as unknown as Resolver<BookingFormValues>,
    defaultValues: {
      startTime: minDateTime,
      endTime: "",
      attendees: 1,
      purpose: "",
      paymentMethod: "cod",
    },
  })

  const startTime = form.watch("startTime")
  const endTime = form.watch("endTime")
  const selectedDate = startTime?.slice(0, 10) || ""
  const availability = useAvailability(room._id, selectedDate)
  const hours = startTime && endTime ? Math.max(0, durationHours(startTime, endTime)) : 0
  const total = Math.round(hours * room.pricePerHour * 100) / 100
  const isSubmitting = createBooking.isPending || initiateEsewa.isPending

  const submit = form.handleSubmit(async (values) => {
    try {
      const paymentMethod =
        total === 0
          ? "cod"
          : values.paymentMethod

      const booking =
        await createBooking.mutateAsync({
          room: room._id,
          startTime: new Date(
            values.startTime
          ).toISOString(),
          endTime: new Date(
            values.endTime
          ).toISOString(),
          attendees: values.attendees,
          purpose: values.purpose,
          paymentMethod,
        })

      if (
        paymentMethod === "esewa" &&
        booking.totalPrice > 0
      ) {
        initiateEsewa.mutate(booking._id, {
          onError: () => {
            navigate(`/bookings/${booking._id}`)
          },
        })

        return
      }

      navigate(`/bookings/${booking._id}`)
    } catch (error) {
      console.error(
        "Booking creation error:",
        error
      )
    }
  })

  if (!user) {
    return (
      <Card className="sticky top-24">
        <CardHeader><CardTitle>Reserve this room</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm leading-6 text-muted-foreground">Sign in as a student to choose a time and send a booking request.</p>
          <Button asChild className="w-full bg-indigo-600 hover:bg-indigo-700"><Link to="/login">Log in to book</Link></Button>
        </CardContent>
      </Card>
    )
  }

  if (user.role === "admin") {
    return (
      <Card className="sticky top-24">
        <CardHeader><CardTitle>Administrator view</CardTitle></CardHeader>
        <CardContent>
          <p className="text-sm leading-6 text-muted-foreground">Administrators manage rooms and booking requests from the Admin Portal.</p>
          <Button asChild variant="outline" className="mt-4 w-full"><Link to="/admin">Open Admin Portal</Link></Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="sticky top-24">
      <CardHeader>
        <CardTitle>Reserve this room</CardTitle>
        <p className="text-sm text-muted-foreground">Open {room.openingTime}–{room.closingTime} · {room.slotDuration}-minute slots</p>
      </CardHeader>
      <CardContent>
        <form onSubmit={submit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="startTime">Start time</Label>
            <Input id="startTime" type="datetime-local" min={minDateTime} {...form.register("startTime")} />
            {form.formState.errors.startTime && <p className="text-xs text-destructive">{form.formState.errors.startTime.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="endTime">End time</Label>
            <Input id="endTime" type="datetime-local" min={startTime || minDateTime} {...form.register("endTime")} />
            {form.formState.errors.endTime && <p className="text-xs text-destructive">{form.formState.errors.endTime.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="attendees">Attendees</Label>
            <Input id="attendees" type="number" min={1} max={room.capacity} {...form.register("attendees", { valueAsNumber: true })} />
            {form.formState.errors.attendees && <p className="text-xs text-destructive">{form.formState.errors.attendees.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="purpose">Purpose</Label>
            <Textarea id="purpose" placeholder="Group assignment, exam preparation, presentation rehearsal..." {...form.register("purpose")} />
            {form.formState.errors.purpose && <p className="text-xs text-destructive">{form.formState.errors.purpose.message}</p>}
          </div>

          {room.pricePerHour > 0 && (
            <Controller
              name="paymentMethod"
              control={form.control}
              render={({ field, fieldState }) => (
                <div className="space-y-2">
                  <Label htmlFor="paymentMethod">Payment method</Label>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id="paymentMethod" className="w-full" aria-invalid={fieldState.invalid}>
                      <SelectValue placeholder="Choose a payment method" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="cod">Pay at the study-room desk</SelectItem>
                      <SelectItem value="esewa">eSewa</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <CreditCard className="size-3.5" />
                    eSewa opens its secure checkout after the request is created.
                  </p>
                  {fieldState.error && <p className="text-xs text-destructive">{fieldState.error.message}</p>}
                </div>
              )}
            />
          )}

          {selectedDate && (
            <div className="rounded-xl bg-muted/60 p-3 text-xs">
              <p className="mb-2 flex items-center gap-1.5 font-medium"><CalendarClock className="size-3.5" />Existing reservations</p>
              {availability.isLoading ? (
                <p className="text-muted-foreground">Checking availability...</p>
              ) : availability.data?.length ? (
                <div className="space-y-1 text-muted-foreground">
                  {availability.data.map((slot) => (
                    <p key={slot._id}>{formatDateTime(slot.startTime)} – {new Date(slot.endTime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</p>
                  ))}
                </div>
              ) : (
                <p className="text-emerald-600">No existing reservations for this date.</p>
              )}
            </div>
          )}

          {hours > 0 && (
            <div className="space-y-2 rounded-xl border p-3 text-sm">
              <div className="flex items-center justify-between text-muted-foreground"><span className="flex items-center gap-1.5"><Clock3 className="size-4" />Duration</span><span>{hours} hour{hours === 1 ? "" : "s"}</span></div>
              <div className="flex items-center justify-between text-muted-foreground"><span className="flex items-center gap-1.5"><Users className="size-4" />Capacity</span><span>Up to {room.capacity}</span></div>
              <div className="flex items-center justify-between border-t pt-2 font-semibold"><span>Total</span><span>{total === 0 ? "Free" : `Rs ${total}`}</span></div>
            </div>
          )}

          <Button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700" disabled={isSubmitting}>
            {createBooking.isPending
              ? "Creating request..."
              : initiateEsewa.isPending
                ? "Redirecting to eSewa..."
                : "Request booking"}
          </Button>
          <p className="text-center text-xs text-muted-foreground">The administrator must confirm the request, including after a successful eSewa payment.</p>
        </form>
      </CardContent>
    </Card>
  )
}
