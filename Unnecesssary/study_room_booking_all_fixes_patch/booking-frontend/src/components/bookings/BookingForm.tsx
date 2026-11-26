import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { Link, useNavigate } from "react-router-dom"
import {
  CalendarClock,
  Clock3,
  Edit3,
  ListChecks,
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
import { Textarea } from "@/components/ui/textarea"
import { useCurrentUser } from "@/hooks/useAuth"
import { useAvailability, useCreateBooking } from "@/hooks/useBookings"
import { bookingSchema, type BookingFormValues } from "@/schemas/forms"
import { durationHours, formatDateTime } from "@/lib/format"
import type { Room } from "@/types"

const MINUTE_MS = 60_000
const MAX_BOOKING_HOURS = 6

function timeToMinutes(value: string): number {
  const [hours, minutes] = value.split(":").map(Number)
  return hours * 60 + minutes
}

function localDateTimeValue(date: Date): string {
  const offset = date.getTimezoneOffset() * MINUTE_MS
  return new Date(date.getTime() - offset).toISOString().slice(0, 16)
}

function nextBookableStart(room: Room): Date {
  const now = new Date(Date.now() + 5 * MINUTE_MS)
  const [openingHour, openingMinute] = room.openingTime.split(":").map(Number)
  const [closingHour, closingMinute] = room.closingTime.split(":").map(Number)

  const opening = new Date(now)
  opening.setHours(openingHour, openingMinute, 0, 0)

  const closing = new Date(now)
  closing.setHours(closingHour, closingMinute, 0, 0)

  let candidate: Date
  if (now <= opening) {
    candidate = opening
  } else {
    const elapsedMinutes = Math.ceil(
      (now.getTime() - opening.getTime()) / MINUTE_MS
    )
    const slotCount = Math.ceil(elapsedMinutes / room.slotDuration)
    candidate = new Date(
      opening.getTime() + slotCount * room.slotDuration * MINUTE_MS
    )
  }

  if (candidate.getTime() + room.slotDuration * MINUTE_MS > closing.getTime()) {
    candidate = new Date(opening)
    candidate.setDate(candidate.getDate() + 1)
  }

  return candidate
}

function sameLocalDay(first: Date, second: Date): boolean {
  return (
    first.getFullYear() === second.getFullYear() &&
    first.getMonth() === second.getMonth() &&
    first.getDate() === second.getDate()
  )
}

export function BookingForm({ room }: { room: Room }) {
  const navigate = useNavigate()
  const { data: user } = useCurrentUser()
  const createBooking = useCreateBooking()

  const initialStart = nextBookableStart(room)
  const initialEnd = new Date(
    initialStart.getTime() + room.slotDuration * MINUTE_MS
  )
  const minDateTime = localDateTimeValue(initialStart)

  const form = useForm<BookingFormValues>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      startTime: minDateTime,
      endTime: localDateTimeValue(initialEnd),
      attendees: 1,
      purpose: "",
    },
  })

  const startTime = form.watch("startTime")
  const endTime = form.watch("endTime")
  const selectedDate = startTime?.slice(0, 10) || ""
  const availability = useAvailability(room._id, selectedDate)
  const hours =
    startTime && endTime
      ? Math.max(0, durationHours(startTime, endTime))
      : 0
  const total = Math.round(hours * room.pricePerHour * 100) / 100

  const submit = form.handleSubmit(async (values) => {
    const start = new Date(values.startTime)
    const end = new Date(values.endTime)

    if (values.attendees > room.capacity) {
      form.setError("attendees", {
        message: `This room supports up to ${room.capacity} attendees`,
      })
      return
    }

    const bookingHours = (end.getTime() - start.getTime()) / 3_600_000
    if (bookingHours > MAX_BOOKING_HOURS) {
      form.setError("endTime", {
        message: `A booking cannot exceed ${MAX_BOOKING_HOURS} hours`,
      })
      return
    }

    if (!sameLocalDay(start, end)) {
      form.setError("endTime", {
        message: "A booking must start and end on the same day",
      })
      return
    }

    const opening = timeToMinutes(room.openingTime)
    const closing = timeToMinutes(room.closingTime)
    const startMinutes = start.getHours() * 60 + start.getMinutes()
    const endMinutes = end.getHours() * 60 + end.getMinutes()

    if (startMinutes < opening || endMinutes > closing) {
      form.setError("endTime", {
        message: `Choose a time between ${room.openingTime} and ${room.closingTime}`,
      })
      return
    }

    if (
      (startMinutes - opening) % room.slotDuration !== 0 ||
      (endMinutes - opening) % room.slotDuration !== 0
    ) {
      form.setError("endTime", {
        message: `Use ${room.slotDuration}-minute booking slots`,
      })
      return
    }

    try {
      const booking = await createBooking.mutateAsync({
        room: room._id,
        startTime: start.toISOString(),
        endTime: end.toISOString(),
        attendees: values.attendees,
        purpose: values.purpose,
        timezoneOffset: start.getTimezoneOffset(),
      })
      navigate(`/bookings/${booking._id}`)
    } catch {
      // The mutation hook displays the backend message in a toast.
    }
  })

  if (!user) {
    return (
      <Card className="sticky top-24">
        <CardHeader>
          <CardTitle>Reserve this room</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm leading-6 text-muted-foreground">
            Sign in as a student to choose a time and send a booking request.
          </p>
          <Button
            asChild
            className="w-full bg-indigo-600 hover:bg-indigo-700"
          >
            <Link to="/login">Log in to book</Link>
          </Button>
        </CardContent>
      </Card>
    )
  }

  if (user.role === "admin") {
    return (
      <Card className="sticky top-24">
        <CardHeader>
          <CardTitle>Administrator controls</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm leading-6 text-muted-foreground">
            Change this room&apos;s price, details, images, and availability
            from the edit page.
          </p>
          <Button
            asChild
            className="w-full bg-indigo-600 hover:bg-indigo-700"
          >
            <Link to={`/admin/rooms/${room._id}/edit`}>
              <Edit3 className="mr-2 size-4" />
              Edit this room
            </Link>
          </Button>
          <Button asChild variant="outline" className="w-full">
            <Link to="/admin/rooms">
              <ListChecks className="mr-2 size-4" />
              Manage all rooms
            </Link>
          </Button>
        </CardContent>
      </Card>
    )
  }

  if (!room.isAvailable) {
    return (
      <Card className="sticky top-24">
        <CardHeader>
          <CardTitle>Room unavailable</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm leading-6 text-muted-foreground">
            The administrator has temporarily disabled booking for this room.
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="sticky top-24">
      <CardHeader>
        <CardTitle>Reserve this room</CardTitle>
        <p className="text-sm text-muted-foreground">
          Open {room.openingTime}–{room.closingTime} · {room.slotDuration}-minute
          slots
        </p>
      </CardHeader>
      <CardContent>
        <form onSubmit={submit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="startTime">Start time</Label>
            <Input
              id="startTime"
              type="datetime-local"
              min={minDateTime}
              step={room.slotDuration * 60}
              {...form.register("startTime")}
            />
            {form.formState.errors.startTime && (
              <p className="text-xs text-destructive">
                {form.formState.errors.startTime.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="endTime">End time</Label>
            <Input
              id="endTime"
              type="datetime-local"
              min={startTime || minDateTime}
              step={room.slotDuration * 60}
              {...form.register("endTime")}
            />
            {form.formState.errors.endTime && (
              <p className="text-xs text-destructive">
                {form.formState.errors.endTime.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="attendees">Attendees</Label>
            <Input
              id="attendees"
              type="number"
              min={1}
              max={room.capacity}
              {...form.register("attendees", { valueAsNumber: true })}
            />
            {form.formState.errors.attendees && (
              <p className="text-xs text-destructive">
                {form.formState.errors.attendees.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="purpose">Purpose</Label>
            <Textarea
              id="purpose"
              placeholder="Group assignment, exam preparation, presentation rehearsal..."
              {...form.register("purpose")}
            />
            {form.formState.errors.purpose && (
              <p className="text-xs text-destructive">
                {form.formState.errors.purpose.message}
              </p>
            )}
          </div>

          {selectedDate && (
            <div className="rounded-xl bg-muted/60 p-3 text-xs">
              <p className="mb-2 flex items-center gap-1.5 font-medium">
                <CalendarClock className="size-3.5" />
                Existing reservations
              </p>
              {availability.isLoading ? (
                <p className="text-muted-foreground">
                  Checking availability...
                </p>
              ) : availability.isError ? (
                <p className="text-destructive">
                  Availability could not be loaded.
                </p>
              ) : availability.data?.length ? (
                <div className="space-y-1 text-muted-foreground">
                  {availability.data.map((slot) => (
                    <p key={slot._id}>
                      {formatDateTime(slot.startTime)} –{" "}
                      {new Date(slot.endTime).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  ))}
                </div>
              ) : (
                <p className="text-emerald-600">
                  No existing reservations for this date.
                </p>
              )}
            </div>
          )}

          {hours > 0 && (
            <div className="space-y-2 rounded-xl border p-3 text-sm">
              <div className="flex items-center justify-between text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <Clock3 className="size-4" />
                  Duration
                </span>
                <span>
                  {hours} hour{hours === 1 ? "" : "s"}
                </span>
              </div>
              <div className="flex items-center justify-between text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <Users className="size-4" />
                  Capacity
                </span>
                <span>Up to {room.capacity}</span>
              </div>
              <div className="flex items-center justify-between border-t pt-2 font-semibold">
                <span>Total</span>
                <span>{total === 0 ? "Free" : `Rs ${total}`}</span>
              </div>
            </div>
          )}

          <Button
            type="submit"
            className="w-full bg-indigo-600 hover:bg-indigo-700"
            disabled={createBooking.isPending}
          >
            {createBooking.isPending
              ? "Sending request..."
              : "Request booking"}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
