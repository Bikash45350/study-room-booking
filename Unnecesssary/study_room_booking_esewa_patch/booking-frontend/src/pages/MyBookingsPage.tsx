import { useEffect } from "react"
import { Link, useSearchParams } from "react-router-dom"
import { toast } from "sonner"
import { CalendarDays } from "lucide-react"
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
import { useMyBookings } from "@/hooks/useBookings"
import type { BookingStatus } from "@/types"

export function MyBookingsPage() {
  const [params, setParams] = useSearchParams()
  const status = (params.get("status") as BookingStatus) || undefined
  const page = Number(params.get("page")) || 1
  const { data, isLoading } = useMyBookings({ status, page, limit: 8 })

  useEffect(() => {
    const outcome = params.get("payment")
    if (outcome === "failed") {
      toast.error("The eSewa payment did not complete. Open the booking and try again.")
      const next = new URLSearchParams(params)
      next.delete("payment")
      setParams(next, { replace: true })
    }
  }, [params, setParams])

  const setValue = (key: string, value?: string | number) => {
    const next = new URLSearchParams(params)
    if (value === undefined || value === "") next.delete(key)
    else next.set(key, String(value))
    if (key !== "page") next.set("page", "1")
    setParams(next, { replace: true })
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div><h1 className="text-3xl font-bold tracking-tight">My bookings</h1><p className="mt-2 text-muted-foreground">Track requests, confirmations and completed study sessions.</p></div>
        <Select value={status || "all"} onValueChange={(value) => setValue("status", value === "all" ? undefined : value)}>
          <SelectTrigger className="w-44"><SelectValue /></SelectTrigger>
          <SelectContent><SelectItem value="all">All statuses</SelectItem><SelectItem value="pending">Pending</SelectItem><SelectItem value="confirmed">Confirmed</SelectItem><SelectItem value="completed">Completed</SelectItem><SelectItem value="cancelled">Cancelled</SelectItem></SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="space-y-4">{Array.from({ length: 4 }).map((_, index) => <Skeleton key={index} className="h-52 rounded-2xl" />)}</div>
      ) : data?.data.length ? (
        <>
          <div className="space-y-4">{data.data.map((booking) => <BookingCard key={booking._id} booking={booking} />)}</div>
          {data.meta.totalPages > 1 && <div className="mt-7 flex justify-center gap-3"><Button variant="outline" disabled={!data.meta.hasPrevPage} onClick={() => setValue("page", data.meta.page - 1)}>Previous</Button><span className="self-center text-sm text-muted-foreground">Page {data.meta.page} of {data.meta.totalPages}</span><Button variant="outline" disabled={!data.meta.hasNextPage} onClick={() => setValue("page", data.meta.page + 1)}>Next</Button></div>}
        </>
      ) : (
        <div className="rounded-2xl border border-dashed py-20 text-center"><CalendarDays className="mx-auto size-10 text-muted-foreground" /><h3 className="mt-4 font-semibold">No bookings found</h3><p className="mt-2 text-sm text-muted-foreground">Reserve a study room to see it here.</p><Button asChild className="mt-5"><Link to="/rooms">Browse rooms</Link></Button></div>
      )}
    </div>
  )
}
