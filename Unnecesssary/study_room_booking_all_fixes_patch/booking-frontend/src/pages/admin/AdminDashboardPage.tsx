import { Link } from "react-router-dom"
import {
  CalendarCheck2,
  Clock3,
  DoorOpen,
  Hourglass,
  UserRoundCheck,
  WalletCards,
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
import {
  useAdminRecentBookings,
  useAdminStats,
} from "@/hooks/useDashboard"
import { formatDateTime } from "@/lib/format"

export function AdminDashboardPage() {
  const { data: stats, isLoading } = useAdminStats()
  const { data: recent } = useAdminRecentBookings()

  const cards = [
    {
      title: "Study rooms",
      value: stats?.totalRooms ?? 0,
      note: `${stats?.availableRooms ?? 0} available`,
      icon: DoorOpen,
    },
    {
      title: "Pending requests",
      value: stats?.pendingBookings ?? 0,
      note: "Need review",
      icon: Hourglass,
    },
    {
      title: "Booked hours",
      value: stats?.totalHours ?? 0,
      note: "Confirmed + completed",
      icon: Clock3,
    },
    {
      title: "Active students",
      value: stats?.activeStudents ?? 0,
      note: "Unique bookers",
      icon: UserRoundCheck,
    },
    {
      title: "Confirmed",
      value: stats?.confirmedBookings ?? 0,
      note: "Upcoming sessions",
      icon: CalendarCheck2,
    },
    {
      title: "Revenue",
      value: `Rs ${stats?.totalRevenue ?? 0}`,
      note: "Paid room time",
      icon: WalletCards,
    },
  ]

  return (
    <div>
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-indigo-600">Admin overview</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight">
            StudySpace dashboard
          </h1>
          <p className="mt-2 text-muted-foreground">
            Manage rooms, booking requests and campus usage.
          </p>
        </div>
        <Button asChild className="bg-indigo-600 hover:bg-indigo-700">
          <Link to="/admin/rooms/new">Add study room</Link>
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map(({ title, value, note, icon: Icon }) => (
          <Card key={title}>
            <CardContent className="p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{title}</p>
                  {isLoading ? (
                    <Skeleton className="mt-3 h-8 w-24" />
                  ) : (
                    <p className="mt-2 text-2xl font-bold">{value}</p>
                  )}
                  <p className="mt-1 text-xs text-muted-foreground">{note}</p>
                </div>
                <span className="grid size-10 place-items-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950">
                  <Icon className="size-5" />
                </span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="mt-7">
        <CardHeader className="flex-row items-center justify-between">
          <div>
            <CardTitle>Recent booking requests</CardTitle>
            <p className="mt-1 text-sm text-muted-foreground">
              Latest activity across your rooms.
            </p>
          </div>
          <Button asChild variant="outline" size="sm">
            <Link to="/admin/bookings">View all</Link>
          </Button>
        </CardHeader>
        <CardContent>
          {recent?.length ? (
            <div className="divide-y rounded-xl border">
              {recent.map((booking) => (
                <Link
                  key={booking._id}
                  to={`/admin/bookings/${booking._id}`}
                  className="grid gap-2 p-4 transition hover:bg-muted/50 sm:grid-cols-[1fr_1fr_auto] sm:items-center"
                >
                  <div>
                    <p className="font-medium">
                      {booking.room?.title || "Removed room"}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {booking.student?.name || "Removed student"}{" "}
                      {booking.student?.studentId
                        ? `· ${booking.student?.studentId}`
                        : ""}
                    </p>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {formatDateTime(booking.startTime)}
                  </p>
                  <StatusBadge status={booking.status} />
                </Link>
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed py-12 text-center text-sm text-muted-foreground">
              No booking activity yet.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
