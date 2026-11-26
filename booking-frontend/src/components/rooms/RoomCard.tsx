import { Link } from "react-router-dom"
import {
  Building2,
  CheckCircle2,
  Clock3,
  Edit3,
  Users,
  XCircle,
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { RoomVisual } from "./RoomVisual"
import { useCurrentUser } from "@/hooks/useAuth"
import { roomTypeLabel } from "@/lib/format"
import type { Room } from "@/types"

export function RoomCard({ room }: { room: Room }) {
  const { data: user } = useCurrentUser()
  const isAdmin = user?.role === "admin"

  return (
    <Card className="group h-full overflow-hidden border-border/70 py-0 transition duration-200 hover:-translate-y-1 hover:shadow-lg">
      <div className="relative h-48 overflow-hidden">
        <Link to={`/rooms/${room._id}`} aria-label={`View ${room.title}`}>
          <RoomVisual room={room} className="transition duration-300 group-hover:scale-105" />
        </Link>
        <Badge className="absolute left-3 top-3" variant="secondary">
          {roomTypeLabel(room.roomType)}
        </Badge>
        {room.isAvailable ? (
          <Badge className="absolute right-3 top-3 border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
            <CheckCircle2 className="mr-1 size-3.5" />Available
          </Badge>
        ) : (
          <Badge variant="destructive" className="absolute right-3 top-3">
            <XCircle className="mr-1 size-3.5" />Unavailable
          </Badge>
        )}
      </div>

      <CardContent className="space-y-4 p-5">
        <div>
          <Link to={`/rooms/${room._id}`} className="hover:text-indigo-600">
            <h3 className="line-clamp-1 text-lg font-semibold">{room.title}</h3>
          </Link>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
            <Building2 className="size-4" />
            {room.building} · {room.roomNumber}
          </p>
        </div>

        <div className="flex items-center justify-between text-sm">
          <span className="flex items-center gap-1.5 text-muted-foreground">
            <Users className="size-4" /> Up to {room.capacity}
          </span>
          <span className="flex items-center gap-1.5 text-muted-foreground">
            <Clock3 className="size-4" /> {room.slotDuration} min
          </span>
        </div>

        <div className="flex items-center justify-between gap-3 border-t pt-3">
          <div className="font-medium">
            {room.pricePerHour === 0 ? (
              <span className="text-emerald-600">Free</span>
            ) : (
              <span>
                Rs {room.pricePerHour}{" "}
                <span className="text-sm font-normal text-muted-foreground">/ hour</span>
              </span>
            )}
          </div>
          {isAdmin && (
            <Button asChild variant="outline" size="sm">
              <Link to={`/admin/rooms/${room._id}/edit`}>
                <Edit3 className="mr-1.5 size-4" />Edit
              </Link>
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
