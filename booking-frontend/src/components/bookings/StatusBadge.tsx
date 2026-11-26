import { Badge } from "@/components/ui/badge"
import { statusVariant } from "@/lib/format"
import type { BookingStatus } from "@/types"

export function StatusBadge({ status }: { status: BookingStatus }) {
  return (
    <Badge variant={statusVariant(status)} className="capitalize">
      {status}
    </Badge>
  )
}
