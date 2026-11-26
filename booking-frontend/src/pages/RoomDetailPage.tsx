import { Link, useParams } from "react-router-dom"
import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  Clock3,
  DoorOpen,
  Edit3,
  ShieldCheck,
  Users,
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { RoomVisual } from "@/components/rooms/RoomVisual"
import { BookingForm } from "@/components/bookings/BookingForm"
import { useCurrentUser } from "@/hooks/useAuth"
import { useRoom } from "@/hooks/useRooms"
import { roomImageUrl, roomTypeLabel } from "@/lib/format"

export function RoomDetailPage() {
  const { id = "" } = useParams()
  const { data: room, isLoading, isError } = useRoom(id)
  const { data: user } = useCurrentUser()

  if (isLoading) return <div className="mx-auto max-w-7xl px-4 py-8"><Skeleton className="h-[600px] rounded-2xl" /></div>
  if (isError || !room) {
    return <div className="mx-auto max-w-3xl px-4 py-20 text-center"><h1 className="text-2xl font-bold">Study room not found</h1><Button asChild variant="outline" className="mt-5"><Link to="/rooms">Back to rooms</Link></Button></div>
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Button asChild variant="ghost" className="mb-5 -ml-3"><Link to="/rooms"><ArrowLeft className="mr-2 size-4" />Back to rooms</Link></Button>
      <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
        <div className="space-y-7">
          <div className="h-[360px] overflow-hidden rounded-2xl border sm:h-[480px]">
            <RoomVisual room={room} />
          </div>
          {room.images.length > 1 && (
            <div className="grid grid-cols-4 gap-3">
              {room.images.slice(1, 5).map((image, index) => (
                <img key={image} src={roomImageUrl(room, index + 1)} alt={`${room.title} ${index + 2}`} className="h-24 w-full rounded-xl object-cover" />
              ))}
            </div>
          )}

          <div>
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <Badge>{roomTypeLabel(room.roomType)}</Badge>
              {room.isAvailable ? (
                <Badge className="border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                  <CheckCircle2 className="mr-1 size-3.5" />Available
                </Badge>
              ) : (
                <Badge variant="destructive">Unavailable</Badge>
              )}
            </div>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{room.title}</h1>
                <p className="mt-3 flex items-center gap-2 text-muted-foreground"><Building2 className="size-4" />{room.building}, {room.floor} · Room {room.roomNumber}</p>
              </div>
              {user?.role === "admin" && (
                <Button asChild className="bg-indigo-600 hover:bg-indigo-700">
                  <Link to={`/admin/rooms/${room._id}/edit`}>
                    <Edit3 className="mr-2 size-4" />Edit room
                  </Link>
                </Button>
              )}
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-4">
            {[
              { icon: Users, label: "Capacity", value: `${room.capacity} people` },
              { icon: Clock3, label: "Hours", value: `${room.openingTime}–${room.closingTime}` },
              { icon: DoorOpen, label: "Time Duration", value: `${room.slotDuration} min` },
              { icon: ShieldCheck, label: "Rate", value: room.pricePerHour === 0 ? "Free" : `Rs ${room.pricePerHour}/hr` },
            ].map(({ icon: Icon, label, value }) => (
              <Card key={label} className="py-0"><CardContent className="p-4"><Icon className="mb-3 size-5 text-indigo-600" /><p className="text-xs text-muted-foreground">{label}</p><p className="mt-1 text-sm font-medium">{value}</p></CardContent></Card>
            ))}
          </div>

          <section>
            <h2 className="text-xl font-semibold">About this room</h2>
            <p className="mt-3 whitespace-pre-line leading-7 text-muted-foreground">{room.description}</p>
          </section>

          <section>
            <h2 className="text-xl font-semibold">Amenities</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {room.amenities.map((amenity) => (
                <div key={amenity} className="flex items-center gap-2 rounded-xl border p-3 text-sm"><CheckCircle2 className="size-4 text-emerald-600" />{amenity}</div>
              ))}
            </div>
          </section>

          {room.rules.length > 0 && (
            <section>
              <h2 className="text-xl font-semibold">Room rules</h2>
              <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
                {room.rules.map((rule) => <li key={rule} className="flex gap-2"><span className="text-indigo-600">•</span>{rule}</li>)}
              </ul>
            </section>
          )}
        </div>
        <BookingForm room={room} />
      </div>
    </div>
  )
}
