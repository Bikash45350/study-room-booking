import { useSearchParams } from "react-router-dom"
import { AlertCircle, CalendarSearch } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { BookingCard } from "@/components/bookings/BookingCard"
import { useAdminBookings } from "@/hooks/useBookings"
import type { BookingStatus } from "@/types"

export function AdminBookingsPage() {
  const [params, setParams] = useSearchParams()
  const status = (params.get("status") as BookingStatus) || undefined
  const page = Number(params.get("page")) || 1

  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
  } = useAdminBookings({ status, page, limit: 8 })

  const setValue = (key: string, value?: string | number) => {
    const next = new URLSearchParams(params)

    if (!value) next.delete(key)
    else next.set(key, String(value))

    if (key !== "page") next.set("page", "1")
    setParams(next, { replace: true })
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Booking requests
          </h1>
          <p className="mt-2 text-muted-foreground">
            Review and manage reservations for your study rooms.
          </p>
        </div>

        <Select
          value={status || "all"}
          onValueChange={(value) =>
            setValue("status", value === "all" ? undefined : value)
          }
        >
          <SelectTrigger className="w-44">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="confirmed">Confirmed</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {isLoading && (
        <div className="space-y-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-52 rounded-2xl" />
          ))}
        </div>
      )}

      {isError && (
        <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-8 text-center">
          <AlertCircle className="mx-auto mb-3 size-10 text-destructive" />
          <h2 className="text-lg font-semibold">
            Booking requests could not be loaded
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-muted-foreground">
            {error instanceof Error
              ? error.message
              : "The server returned an unexpected error."}
          </p>
          <Button className="mt-5" onClick={() => refetch()}>
            Try again
          </Button>
        </div>
      )}

      {!isLoading && !isError && data?.data.length ? (
        <>
          <div className="space-y-4">
            {data.data.map((booking) => (
              <BookingCard key={booking._id} booking={booking} admin />
            ))}
          </div>

          {data.meta.totalPages > 1 && (
            <div className="mt-7 flex justify-center gap-3">
              <Button
                variant="outline"
                disabled={!data.meta.hasPrevPage}
                onClick={() => setValue("page", data.meta.page - 1)}
              >
                Previous
              </Button>

              <span className="self-center text-sm text-muted-foreground">
                Page {data.meta.page} of {data.meta.totalPages}
              </span>

              <Button
                variant="outline"
                disabled={!data.meta.hasNextPage}
                onClick={() => setValue("page", data.meta.page + 1)}
              >
                Next
              </Button>
            </div>
          )}
        </>
      ) : null}

      {!isLoading && !isError && !data?.data.length && (
        <div className="rounded-2xl border border-dashed p-12 text-center">
          <CalendarSearch className="mx-auto mb-3 size-10 text-muted-foreground" />
          <h2 className="text-lg font-semibold">No booking requests found</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Student booking requests will appear here.
          </p>
        </div>
      )}
    </div>
  )
}
