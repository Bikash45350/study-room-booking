import { useEffect, useState } from "react"
import { BookOpen, Monitor, Presentation, Users } from "lucide-react"
import { cn } from "@/lib/utils"
import { roomImageUrl } from "@/lib/format"
import type { Room, RoomType } from "@/types"

const icons: Record<RoomType, typeof BookOpen> = {
  individual: BookOpen,
  group: Users,
  "computer-lab": Monitor,
  presentation: Presentation,
}

export function RoomVisual({
  room,
  className,
}: {
  room?: Partial<Room> | null
  className?: string
}) {
  const image = roomImageUrl(room)
  const [imageFailed, setImageFailed] = useState(false)

  useEffect(() => {
    setImageFailed(false)
  }, [image])

  const Icon = room?.roomType ? icons[room.roomType] : BookOpen

  if (image && !imageFailed) {
    return (
      <img
        src={image}
        alt={room?.title || "Study room"}
        className={cn("h-full w-full object-cover", className)}
        onError={() => setImageFailed(true)}
      />
    )
  }

  return (
    <div
      className={cn(
        "flex h-full w-full items-center justify-center bg-gradient-to-br from-indigo-100 via-sky-50 to-cyan-100 text-indigo-700 dark:from-indigo-950 dark:via-slate-900 dark:to-cyan-950 dark:text-indigo-300",
        className
      )}
    >
      <Icon className="size-16" strokeWidth={1.4} />
    </div>
  )
}
