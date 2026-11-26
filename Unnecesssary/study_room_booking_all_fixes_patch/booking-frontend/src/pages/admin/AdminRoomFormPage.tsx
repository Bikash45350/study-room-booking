import { zodResolver } from "@hookform/resolvers/zod"
import { useEffect, useState } from "react"
import { useForm } from "react-hook-form"
import { Link, useNavigate, useParams } from "react-router-dom"
import { ArrowLeft, ImagePlus, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  useAddRoomImages,
  useCreateRoom,
  useDeleteRoomImage,
  useRoom,
  useUpdateRoom,
} from "@/hooks/useRooms"
import { roomSchema, type RoomFormValues } from "@/schemas/forms"
import { roomImageUrl } from "@/lib/format"
import type { RoomPayload, RoomType } from "@/types"

const defaults: RoomFormValues = {
  title: "",
  description: "",
  building: "",
  floor: "",
  roomNumber: "",
  roomType: "group",
  pricePerHour: 100,
  capacity: 4,
  openingTime: "08:00",
  closingTime: "22:00",
  slotDuration: 60,
  amenitiesText: "WiFi, Whiteboard, Charging Ports",
  rulesText: "Leave the room clean\nKeep noise at a reasonable level",
  isAvailable: true,
}

function splitList(value: string): string[] {
  return value
    .split(/,|\n/)
    .map((item) => item.trim())
    .filter(Boolean)
}

export function AdminRoomFormPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEditing = Boolean(id)
  const { data: room, isLoading } = useRoom(id || "")
  const createRoom = useCreateRoom()
  const updateRoom = useUpdateRoom()
  const addImages = useAddRoomImages()
  const deleteImage = useDeleteRoomImage()
  const [images, setImages] = useState<File[]>([])

  const form = useForm<RoomFormValues>({
    resolver: zodResolver(roomSchema),
    defaultValues: defaults,
  })

  useEffect(() => {
    if (!room) return
    form.reset({
      title: room.title,
      description: room.description,
      building: room.building,
      floor: room.floor,
      roomNumber: room.roomNumber,
      roomType: room.roomType,
      pricePerHour: room.pricePerHour,
      capacity: room.capacity,
      openingTime: room.openingTime,
      closingTime: room.closingTime,
      slotDuration: room.slotDuration,
      amenitiesText: room.amenities.join(", "),
      rulesText: room.rules.join("\n"),
      isAvailable: room.isAvailable,
    })
  }, [room, form])

  const submit = form.handleSubmit(async (values) => {
    const payload: RoomPayload = {
      title: values.title,
      description: values.description,
      building: values.building,
      floor: values.floor,
      roomNumber: values.roomNumber,
      roomType: values.roomType,
      pricePerHour: values.pricePerHour,
      capacity: values.capacity,
      openingTime: values.openingTime,
      closingTime: values.closingTime,
      slotDuration: values.slotDuration as 30 | 60 | 90 | 120,
      amenities: splitList(values.amenitiesText),
      rules: splitList(values.rulesText),
      isAvailable: values.isAvailable,
    }

    if (id) {
      await updateRoom.mutateAsync({ id, payload })
      if (images.length) {
        const imageData = new FormData()
        images.forEach((image) => imageData.append("images", image))
        await addImages.mutateAsync({ id, formData: imageData })
      }
    } else {
      const formData = new FormData()
      Object.entries(payload).forEach(([key, value]) => {
        if (Array.isArray(value)) formData.append(key, JSON.stringify(value))
        else formData.append(key, String(value))
      })
      images.forEach((image) => formData.append("images", image))
      await createRoom.mutateAsync(formData)
    }
    navigate("/admin/rooms")
  })

  if (isEditing && isLoading) return <div className="py-20 text-center text-muted-foreground">Loading room...</div>

  const error = (name: keyof RoomFormValues) => form.formState.errors[name]?.message
  const pending = createRoom.isPending || updateRoom.isPending || addImages.isPending
  const remainingImageSlots = Math.max(0, 5 - (room?.images?.length ?? 0))

  return (
    <div>
      <Button asChild variant="ghost" className="mb-4 -ml-3"><Link to="/admin/rooms"><ArrowLeft className="mr-2 size-4" />Back to rooms</Link></Button>
      <div className="mb-6"><h1 className="text-3xl font-bold tracking-tight">{isEditing ? "Edit study room" : "Add study room"}</h1><p className="mt-2 text-muted-foreground">Set room details, operating hours, capacity and equipment.</p></div>
      <form onSubmit={submit} className="space-y-6">
        <Card><CardHeader><CardTitle>Basic information</CardTitle></CardHeader><CardContent className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-2 sm:col-span-2"><Label htmlFor="title">Room title</Label><Input id="title" {...form.register("title")} />{error("title") && <p className="text-xs text-destructive">{error("title")}</p>}</div>
          <div className="space-y-2 sm:col-span-2"><Label htmlFor="description">Description</Label><Textarea id="description" rows={5} {...form.register("description")} />{error("description") && <p className="text-xs text-destructive">{error("description")}</p>}</div>
          <div className="space-y-2"><Label htmlFor="building">Building</Label><Input id="building" {...form.register("building")} />{error("building") && <p className="text-xs text-destructive">{error("building")}</p>}</div>
          <div className="space-y-2"><Label htmlFor="floor">Floor</Label><Input id="floor" {...form.register("floor")} />{error("floor") && <p className="text-xs text-destructive">{error("floor")}</p>}</div>
          <div className="space-y-2"><Label htmlFor="roomNumber">Room number</Label><Input id="roomNumber" {...form.register("roomNumber")} />{error("roomNumber") && <p className="text-xs text-destructive">{error("roomNumber")}</p>}</div>
          <div className="space-y-2"><Label>Room type</Label><Select value={form.watch("roomType")} onValueChange={(value: RoomType) => form.setValue("roomType", value)}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="individual">Individual</SelectItem><SelectItem value="group">Group study</SelectItem><SelectItem value="computer-lab">Computer lab</SelectItem><SelectItem value="presentation">Presentation</SelectItem></SelectContent></Select></div>
        </CardContent></Card>

        <Card><CardHeader><CardTitle>Capacity and schedule</CardTitle></CardHeader><CardContent className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-2"><Label htmlFor="capacity">Capacity</Label><Input id="capacity" type="number" min={1} max={100} {...form.register("capacity", { valueAsNumber: true })} />{error("capacity") && <p className="text-xs text-destructive">{error("capacity")}</p>}</div>
          <div className="space-y-2"><Label htmlFor="price">Hourly rate (Rs)</Label><Input id="price" type="number" min={0} {...form.register("pricePerHour", { valueAsNumber: true })} /><p className="text-xs text-muted-foreground">Enter 0 only when the room should be free.</p>{error("pricePerHour") && <p className="text-xs text-destructive">{error("pricePerHour")}</p>}</div>
          <div className="space-y-2"><Label htmlFor="opening">Opening time</Label><Input id="opening" type="time" {...form.register("openingTime")} />{error("openingTime") && <p className="text-xs text-destructive">{error("openingTime")}</p>}</div>
          <div className="space-y-2"><Label htmlFor="closing">Closing time</Label><Input id="closing" type="time" {...form.register("closingTime")} />{error("closingTime") && <p className="text-xs text-destructive">{error("closingTime")}</p>}</div>
          <div className="space-y-2 sm:col-span-2"><Label>Slot duration</Label><Select value={String(form.watch("slotDuration"))} onValueChange={(value) => form.setValue("slotDuration", Number(value))}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{[30, 60, 90, 120].map((minutes) => <SelectItem key={minutes} value={String(minutes)}>{minutes} minutes</SelectItem>)}</SelectContent></Select></div>
          <label className="flex items-center gap-3 self-end rounded-xl border p-3 text-sm sm:col-span-2"><input type="checkbox" className="size-4" {...form.register("isAvailable")} />Available for booking</label>
        </CardContent></Card>

        <Card><CardHeader><CardTitle>Amenities and rules</CardTitle></CardHeader><CardContent className="grid gap-5 sm:grid-cols-2"><div className="space-y-2"><Label htmlFor="amenities">Amenities</Label><Textarea id="amenities" rows={5} placeholder="WiFi, Whiteboard, Projector" {...form.register("amenitiesText")} /><p className="text-xs text-muted-foreground">Separate items with commas or new lines.</p></div><div className="space-y-2"><Label htmlFor="rules">Room rules</Label><Textarea id="rules" rows={5} placeholder="Leave the room clean" {...form.register("rulesText")} /><p className="text-xs text-muted-foreground">One rule per line works best.</p></div></CardContent></Card>

        <Card><CardHeader><CardTitle>Room images</CardTitle></CardHeader><CardContent className="space-y-4">
          {room?.images?.length ? <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{room.images.map((image, index) => <div key={image} className="relative overflow-hidden rounded-xl border"><img src={roomImageUrl(room, index)} alt="Study room" className="h-28 w-full object-cover" /><Button type="button" size="sm" variant="destructive" className="absolute right-2 top-2 size-7 p-0" onClick={() => id && deleteImage.mutate({ id, imageName: image })}><X className="size-4" /></Button></div>)}</div> : null}
          <label className={`flex flex-col items-center justify-center rounded-xl border border-dashed p-8 text-center transition ${remainingImageSlots > 0 ? "cursor-pointer hover:bg-muted/50" : "cursor-not-allowed opacity-60"}`}><ImagePlus className="size-8 text-indigo-600" /><span className="mt-3 text-sm font-medium">{remainingImageSlots > 0 ? `Choose up to ${remainingImageSlots} more image${remainingImageSlots === 1 ? "" : "s"}` : "Maximum of five images reached"}</span><span className="mt-1 text-xs text-muted-foreground">JPG, PNG or WebP · Maximum 5 MB each</span><input type="file" accept="image/jpeg,image/png,image/webp" multiple disabled={remainingImageSlots === 0} className="hidden" onChange={(event) => setImages(Array.from(event.target.files || []).slice(0, remainingImageSlots))} /></label>
          {images.length > 0 && <p className="text-sm text-muted-foreground">{images.length} new image{images.length === 1 ? "" : "s"} selected.</p>}
        </CardContent></Card>

        <div className="flex justify-end gap-3"><Button asChild type="button" variant="outline"><Link to="/admin/rooms">Cancel</Link></Button><Button type="submit" className="bg-indigo-600 hover:bg-indigo-700" disabled={pending}>{pending ? "Saving..." : isEditing ? "Save changes" : "Create room"}</Button></div>
      </form>
    </div>
  )
}
