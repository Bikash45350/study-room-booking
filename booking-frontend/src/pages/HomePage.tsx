import { useState } from "react"
import type { FormEvent } from "react"
import { useNavigate } from "react-router-dom"
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Search,
  ShieldCheck,
  Sparkles,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { RoomCard } from "@/components/rooms/RoomCard"
import { Skeleton } from "@/components/ui/skeleton"
import { useFeaturedRooms } from "@/hooks/useRooms"

export function HomePage() {
  const navigate = useNavigate()
  const [search, setSearch] = useState("")
  const { data, isLoading } = useFeaturedRooms()

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const query = search.trim()
    navigate(query ? `/rooms?search=${encodeURIComponent(query)}` : "/rooms")
  }

  return (
    <div>
      <section className="relative overflow-hidden border-b bg-gradient-to-br from-indigo-950 via-indigo-900 to-cyan-900 text-white">
        <div className="absolute inset-0 opacity-25 [background-image:radial-gradient(circle_at_20%_20%,white_0,transparent_35%),radial-gradient(circle_at_80%_30%,#67e8f9_0,transparent_30%)]" />
        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
          <div className="max-w-3xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-sm backdrop-blur">
              <Sparkles className="size-4" /> Reserve focused spaces in minutes
            </div>
            <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">
              Your best work starts with the right study space.
            </h1>
            <p className="mt-6 max-w-2xl text-lg text-indigo-100 sm:text-xl">
              Discover quiet pods, collaborative rooms, computer labs and presentation spaces across campus.
            </p>
            <form onSubmit={submit} className="mt-8 flex max-w-2xl flex-col gap-3 rounded-2xl bg-white p-3 shadow-2xl sm:flex-row">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 size-5 -translate-y-1/2 text-slate-400" />
                <Input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search by building, room or purpose..."
                  className="h-12 border-0 pl-10 text-slate-900 shadow-none focus-visible:ring-0"
                />
              </div>
              <Button type="submit" size="lg" className="h-12 bg-indigo-600 text-white hover:bg-indigo-700">
                Find a room <ArrowRight className="ml-2 size-4" />
              </Button>
            </form>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-4 px-4 py-10 sm:grid-cols-3 sm:px-6 lg:px-8">
        {[
          { icon: Search, title: "Find the right space", text: "Filter by building, capacity, room type and amenities." },
          { icon: CalendarClock, title: "Choose your time", text: "Select a start and end time that fits your schedule." },
          { icon: ShieldCheck, title: "Get confirmation", text: "Administrators review requests and keep rooms organised." },
        ].map(({ icon: Icon, title, text }) => (
          <Card key={title} className="border-0 bg-muted/50 shadow-none">
            <CardContent className="flex gap-4 p-5">
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                <Icon className="size-5" />
              </span>
              <div>
                <h3 className="font-semibold">{title}</h3>
                <p className="mt-1 text-sm leading-6 text-muted-foreground">{text}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-7 flex items-end justify-between gap-4">
          <div>
            <p className="mb-2 flex items-center gap-2 text-sm font-medium text-indigo-600">
              <CheckCircle2 className="size-4" /> Available now
            </p>
            <h2 className="text-3xl font-bold tracking-tight">Recently added study rooms</h2>
          </div>
          <Button variant="outline" onClick={() => navigate("/rooms")}>
            View all rooms
          </Button>
        </div>

        {isLoading ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <Skeleton key={index} className="h-[360px] rounded-2xl" />
            ))}
          </div>
        ) : data?.data.length ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {data.data.map((room) => <RoomCard key={room._id} room={room} />)}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed py-16 text-center text-muted-foreground">
            No study rooms have been added yet.
          </div>
        )}
      </section>
    </div>
  )
}
