import { Link, useSearchParams } from "react-router-dom"
import { CheckCircle2, Edit3, Plus, Trash2, XCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { RoomVisual } from "@/components/rooms/RoomVisual"
import { useAdminRooms, useDeleteRoom } from "@/hooks/useRooms"
import { roomTypeLabel } from "@/lib/format"
import type { RoomFilters, RoomType } from "@/types"

export function AdminRoomsPage() {
  const [params, setParams] = useSearchParams()
  const deleteRoom = useDeleteRoom()
  const filters: RoomFilters = {
    page: Number(params.get("page")) || 1,
    limit: 8,
    search: params.get("search") || undefined,
    status: (params.get("status") as "active" | "inactive") || undefined,
    roomType: (params.get("roomType") as RoomType) || undefined,
  }
  const { data, isLoading } = useAdminRooms(filters)

  const setFilter = (key: string, value?: string | number) => {
    const next = new URLSearchParams(params)
    if (!value) next.delete(key)
    else next.set(key, String(value))
    if (key !== "page") next.set("page", "1")
    setParams(next, { replace: true })
  }

  const remove = (id: string) => {
    if (window.confirm("Delete this study room? This cannot be undone.")) {
      deleteRoom.mutate(id)
    }
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Study rooms</h1>
          <p className="mt-2 text-muted-foreground">
            Every administrator can edit room details, change availability, or remove a room.
          </p>
        </div>
        <Button asChild className="bg-indigo-600 hover:bg-indigo-700">
          <Link to="/admin/rooms/new"><Plus className="mr-2 size-4" />Add room</Link>
        </Button>
      </div>

      <Card className="mb-5">
        <CardContent className="grid gap-3 p-4 sm:grid-cols-3">
          <Input
            placeholder="Search rooms..."
            value={filters.search || ""}
            onChange={(event) => setFilter("search", event.target.value || undefined)}
          />
          <Select
            value={filters.status || "all"}
            onValueChange={(value) => setFilter("status", value === "all" ? undefined : value)}
          >
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              <SelectItem value="active">Available</SelectItem>
              <SelectItem value="inactive">Unavailable</SelectItem>
            </SelectContent>
          </Select>
          <Select
            value={filters.roomType || "all"}
            onValueChange={(value) => setFilter("roomType", value === "all" ? undefined : value)}
          >
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All types</SelectItem>
              <SelectItem value="individual">Individual</SelectItem>
              <SelectItem value="group">Group study</SelectItem>
              <SelectItem value="computer-lab">Computer lab</SelectItem>
              <SelectItem value="presentation">Presentation</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {isLoading ? (
        <div className="space-y-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-44 rounded-2xl" />
          ))}
        </div>
      ) : data?.data.length ? (
        <>
          <div className="space-y-4">
            {data.data.map((room) => (
              <Card key={room._id} className="overflow-hidden py-0">
                <CardContent className="grid gap-0 p-0 sm:grid-cols-[190px_1fr]">
                  <div className="h-44 sm:h-full"><RoomVisual room={room} /></div>
                  <div className="p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap gap-2">
                          <Badge variant="secondary">{roomTypeLabel(room.roomType)}</Badge>
                          {room.isAvailable ? (
                            <Badge className="border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                              <CheckCircle2 className="mr-1 size-3.5" />Available
                            </Badge>
                          ) : (
                            <Badge variant="destructive">
                              <XCircle className="mr-1 size-3.5" />Unavailable
                            </Badge>
                          )}
                        </div>
                        <h2 className="mt-3 text-lg font-semibold">{room.title}</h2>
                        <p className="mt-1 text-sm text-muted-foreground">
                          {room.building} · {room.floor} · {room.roomNumber}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button asChild variant="outline" size="sm">
                          <Link to={`/admin/rooms/${room._id}/edit`}>
                            <Edit3 className="mr-1.5 size-4" />Edit room
                          </Link>
                        </Button>
                        <Button
                          variant="destructive"
                          size="sm"
                          aria-label={`Delete ${room.title}`}
                          onClick={() => remove(room._id)}
                          disabled={deleteRoom.isPending}
                        >
                          <Trash2 className="size-4" />
                        </Button>
                      </div>
                    </div>
                    <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 border-t pt-4 text-sm text-muted-foreground">
                      <span>Capacity: {room.capacity}</span>
                      <span>{room.openingTime}–{room.closingTime}</span>
                      <span>{room.pricePerHour === 0 ? "Free" : `Rs ${room.pricePerHour}/hour`}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {data.meta.totalPages > 1 && (
            <div className="mt-6 flex justify-center gap-3">
              <Button
                variant="outline"
                disabled={!data.meta.hasPrevPage}
                onClick={() => setFilter("page", data.meta.page - 1)}
              >Previous</Button>
              <span className="self-center text-sm text-muted-foreground">
                Page {data.meta.page} of {data.meta.totalPages}
              </span>
              <Button
                variant="outline"
                disabled={!data.meta.hasNextPage}
                onClick={() => setFilter("page", data.meta.page + 1)}
              >Next</Button>
            </div>
          )}
        </>
      ) : (
        <div className="rounded-2xl border border-dashed py-20 text-center">
          <h3 className="font-semibold">No study rooms found</h3>
          <Button asChild className="mt-5"><Link to="/admin/rooms/new">Add your first room</Link></Button>
        </div>
      )}
    </div>
  )
}
