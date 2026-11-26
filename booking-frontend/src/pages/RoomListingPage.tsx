import { useState } from "react"
import type { FormEvent } from "react"
import { Search, SlidersHorizontal, X } from "lucide-react"
import { useSearchParams } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { RoomCard } from "@/components/rooms/RoomCard"
import { Skeleton } from "@/components/ui/skeleton"
import { useRooms } from "@/hooks/useRooms"
import type { RoomFilters, RoomType } from "@/types"

export function RoomListingPage() {
  const [params, setParams] = useSearchParams()
  const [searchInput, setSearchInput] = useState(params.get("search") || "")
  const [showFilters, setShowFilters] = useState(false)

  const filters: RoomFilters = {
    page: Number(params.get("page")) || 1,
    limit: 12,
    search: params.get("search") || undefined,
    building: params.get("building") || undefined,
    roomType: (params.get("roomType") as RoomType) || undefined,
    capacity: params.get("capacity") ? Number(params.get("capacity")) : undefined,
    minPrice: params.get("minPrice") ? Number(params.get("minPrice")) : undefined,
    maxPrice: params.get("maxPrice") ? Number(params.get("maxPrice")) : undefined,
    sort: (params.get("sort") as RoomFilters["sort"]) || "newest",
  }

  const { data, isLoading, isFetching } = useRooms(filters)

  const setFilter = (key: string, value?: string | number) => {
    const next = new URLSearchParams(params)
    if (value === undefined || value === "") next.delete(key)
    else next.set(key, String(value))
    if (key !== "page") next.set("page", "1")
    setParams(next, { replace: true })
  }

  const submitSearch = (event: FormEvent) => {
    event.preventDefault()
    setFilter("search", searchInput.trim() || undefined)
  }

  const reset = () => {
    setSearchInput("")
    setParams(new URLSearchParams(), { replace: true })
  }

  const activeCount = [filters.search, filters.building, filters.roomType, filters.capacity, filters.minPrice, filters.maxPrice].filter(Boolean).length

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Browse study rooms</h1>
        <p className="mt-2 text-muted-foreground">Choose a space that matches your group size, equipment and schedule.</p>
      </div>

      <form onSubmit={submitSearch} className="mb-6 flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Search by room, building or description..."
            className="pl-10"
          />
        </div>
        <Button type="submit">Search</Button>
        <Button type="button" variant="outline" className="lg:hidden" onClick={() => setShowFilters((value) => !value)}>
          <SlidersHorizontal className="size-4" />
          {activeCount > 0 && <span className="ml-1">{activeCount}</span>}
        </Button>
      </form>

      <div className="grid gap-8 lg:grid-cols-[250px_1fr]">
        <aside className={`${showFilters ? "block" : "hidden"} h-fit rounded-2xl border bg-card p-5 lg:block`}>
          <div className="mb-5 flex items-center justify-between">
            <h2 className="font-semibold">Filters</h2>
            {activeCount > 0 && (
              <Button variant="ghost" size="sm" onClick={reset}><X className="mr-1 size-4" />Reset</Button>
            )}
          </div>
          <div className="space-y-5">
            <div className="space-y-2">
              <Label>Building</Label>
              <Input value={filters.building || ""} onChange={(event) => setFilter("building", event.target.value || undefined)} placeholder="e.g. Central Library" />
            </div>
            <div className="space-y-2">
              <Label>Room type</Label>
              <Select value={filters.roomType || "all"} onValueChange={(value) => setFilter("roomType", value === "all" ? undefined : value)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All room types</SelectItem>
                  <SelectItem value="individual">Individual</SelectItem>
                  <SelectItem value="group">Group study</SelectItem>
                  <SelectItem value="computer-lab">Computer lab</SelectItem>
                  <SelectItem value="presentation">Presentation</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Minimum capacity</Label>
              <Select value={filters.capacity ? String(filters.capacity) : "any"} onValueChange={(value) => setFilter("capacity", value === "any" ? undefined : Number(value))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="any">Any capacity</SelectItem>
                  {[1, 2, 4, 6, 8, 12, 20].map((capacity) => (
                    <SelectItem key={capacity} value={String(capacity)}>{capacity}+ people</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Hourly rate (Rs)</Label>
              <div className="grid grid-cols-2 gap-2">
                <Input type="number" min={0} placeholder="Min" value={filters.minPrice ?? ""} onChange={(event) => setFilter("minPrice", event.target.value ? Number(event.target.value) : undefined)} />
                <Input type="number" min={0} placeholder="Max" value={filters.maxPrice ?? ""} onChange={(event) => setFilter("maxPrice", event.target.value ? Number(event.target.value) : undefined)} />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Sort by</Label>
              <Select value={filters.sort || "newest"} onValueChange={(value) => setFilter("sort", value)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">Newest</SelectItem>
                  <SelectItem value="price_asc">Price: low to high</SelectItem>
                  <SelectItem value="price_desc">Price: high to low</SelectItem>
                  <SelectItem value="capacity_desc">Largest capacity</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </aside>

        <section>
          <div className="mb-5 flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              {data?.meta.total ?? 0} rooms found {isFetching && !isLoading ? "· Updating..." : ""}
            </p>
          </div>
          {isLoading ? (
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => <Skeleton key={index} className="h-[360px] rounded-2xl" />)}
            </div>
          ) : data?.data.length ? (
            <>
              <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                {data.data.map((room) => <RoomCard key={room._id} room={room} />)}
              </div>
              {data.meta.totalPages > 1 && (
                <div className="mt-8 flex items-center justify-center gap-3">
                  <Button variant="outline" disabled={!data.meta.hasPrevPage} onClick={() => setFilter("page", data.meta.page - 1)}>Previous</Button>
                  <span className="text-sm text-muted-foreground">Page {data.meta.page} of {data.meta.totalPages}</span>
                  <Button variant="outline" disabled={!data.meta.hasNextPage} onClick={() => setFilter("page", data.meta.page + 1)}>Next</Button>
                </div>
              )}
            </>
          ) : (
            <div className="rounded-2xl border border-dashed py-20 text-center">
              <h3 className="font-semibold">No matching study rooms</h3>
              <p className="mt-2 text-sm text-muted-foreground">Try changing or clearing your filters.</p>
              <Button variant="outline" className="mt-5" onClick={reset}>Clear filters</Button>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
