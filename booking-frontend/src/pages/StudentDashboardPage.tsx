import { Link } from "react-router-dom"
import { CalendarCheck2, Clock3, Hourglass, WalletCards } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { BookingCard } from "@/components/bookings/BookingCard"
import { useCurrentUser } from "@/hooks/useAuth"
import { useMyBookings } from "@/hooks/useBookings"
import { useStudentStats } from "@/hooks/useDashboard"

export function StudentDashboardPage() {
  const { data: user } = useCurrentUser()
  const { data: stats, isLoading } = useStudentStats()
  const { data: bookings } = useMyBookings({ page: 1, limit: 3 })

  const cards = [
    { title: "Upcoming", value: stats?.upcomingBookings ?? 0, icon: CalendarCheck2 },
    { title: "Pending", value: stats?.pendingBookings ?? 0, icon: Hourglass },
    { title: "Hours booked", value: stats?.hoursBooked ?? 0, icon: Clock3 },
    { title: "Total cost", value: `Rs ${stats?.totalSpent ?? 0}`, icon: WalletCards },
  ]

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div><p className="text-sm font-medium text-indigo-600">Student dashboard</p><h1 className="mt-1 text-3xl font-bold tracking-tight">Hello, {user?.name?.split(" ")[0]}</h1><p className="mt-2 text-muted-foreground">Plan your next focused study session.</p></div>
        <Button asChild className="bg-indigo-600 hover:bg-indigo-700"><Link to="/rooms">Book a study room</Link></Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(({ title, value, icon: Icon }) => (
          <Card key={title}><CardContent className="p-5"><div className="flex items-center justify-between"><p className="text-sm text-muted-foreground">{title}</p><span className="grid size-9 place-items-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950"><Icon className="size-4" /></span></div>{isLoading ? <Skeleton className="mt-4 h-8 w-20" /> : <p className="mt-4 text-2xl font-bold">{value}</p>}</CardContent></Card>
        ))}
      </div>

      <Card className="mt-8">
        <CardHeader className="flex-row items-center justify-between"><div><CardTitle>Recent bookings</CardTitle><p className="mt-1 text-sm text-muted-foreground">Your latest room requests and sessions.</p></div><Button asChild variant="outline" size="sm"><Link to="/bookings">View all</Link></Button></CardHeader>
        <CardContent>
          {bookings?.data.length ? <div className="space-y-4">{bookings.data.map((booking) => <BookingCard key={booking._id} booking={booking} />)}</div> : <div className="rounded-xl border border-dashed py-12 text-center text-sm text-muted-foreground">You have not booked a room yet.</div>}
        </CardContent>
      </Card>
    </div>
  )
}
