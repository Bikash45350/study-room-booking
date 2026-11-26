import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { roomApi } from "@/services/roomApi"
import type { RoomFilters, RoomPayload } from "@/types"

export const roomKeys = {
  all: ["rooms"] as const,
  list: (filters: RoomFilters) => [...roomKeys.all, "list", filters] as const,
  admin: (filters: RoomFilters) => [...roomKeys.all, "admin", filters] as const,
  featured: () => [...roomKeys.all, "featured"] as const,
  detail: (id: string) => [...roomKeys.all, "detail", id] as const,
}

export function useRooms(filters: RoomFilters = {}) {
  return useQuery({
    queryKey: roomKeys.list(filters),
    queryFn: () => roomApi.getAll(filters),
    placeholderData: (previous) => previous,
  })
}

export function useAdminRooms(filters: RoomFilters = {}) {
  return useQuery({
    queryKey: roomKeys.admin(filters),
    queryFn: () => roomApi.getAdmin(filters),
    placeholderData: (previous) => previous,
  })
}

export function useFeaturedRooms() {
  return useQuery({ queryKey: roomKeys.featured(), queryFn: roomApi.getFeatured })
}

export function useRoom(id: string) {
  return useQuery({
    queryKey: roomKeys.detail(id),
    queryFn: () => roomApi.getById(id),
    enabled: Boolean(id),
  })
}

export function useCreateRoom() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: roomApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: roomKeys.all })
      toast.success("Study room created")
    },
    onError: (error: Error) => toast.error(error.message),
  })
}

export function useUpdateRoom() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<RoomPayload> }) =>
      roomApi.update(id, payload),
    onSuccess: (_room, variables) => {
      queryClient.invalidateQueries({ queryKey: roomKeys.all })
      queryClient.invalidateQueries({ queryKey: roomKeys.detail(variables.id) })
      toast.success("Study room updated")
    },
    onError: (error: Error) => toast.error(error.message),
  })
}

export function useAddRoomImages() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, formData }: { id: string; formData: FormData }) =>
      roomApi.addImages(id, formData),
    onSuccess: (_room, variables) => {
      queryClient.invalidateQueries({ queryKey: roomKeys.all })
      queryClient.invalidateQueries({ queryKey: roomKeys.detail(variables.id) })
      toast.success("Images added")
    },
    onError: (error: Error) => toast.error(error.message),
  })
}

export function useDeleteRoomImage() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, imageName }: { id: string; imageName: string }) =>
      roomApi.deleteImage(id, imageName),
    onSuccess: (_result, variables) => {
      queryClient.invalidateQueries({ queryKey: roomKeys.all })
      queryClient.invalidateQueries({ queryKey: roomKeys.detail(variables.id) })
      toast.success("Image removed")
    },
    onError: (error: Error) => toast.error(error.message),
  })
}

export function useDeleteRoom() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: roomApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: roomKeys.all })
      toast.success("Study room deleted")
    },
    onError: (error: Error) => toast.error(error.message),
  })
}
