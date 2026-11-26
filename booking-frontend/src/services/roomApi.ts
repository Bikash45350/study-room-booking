import api from "./api"
import type { Room, RoomFilters, RoomPayload, RoomsResponse } from "@/types"

export const roomApi = {
  async getAll(filters: RoomFilters = {}): Promise<RoomsResponse> {
    const { data } = await api.get<RoomsResponse>("/rooms", { params: filters })
    return data
  },
  async getFeatured(): Promise<RoomsResponse> {
    const { data } = await api.get<RoomsResponse>("/rooms", {
      params: { limit: 6, sort: "newest" },
    })
    return data
  },
  async getAdmin(filters: RoomFilters = {}): Promise<RoomsResponse> {
    const { data } = await api.get<RoomsResponse>("/rooms/admin", { params: filters })
    return data
  },
  async getById(id: string): Promise<Room> {
    const { data } = await api.get<{ data: Room }>(`/rooms/${id}`)
    return data.data
  },
  async create(formData: FormData): Promise<Room> {
    const { data } = await api.post<{ data: Room }>("/rooms", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    })
    return data.data
  },
  async update(id: string, payload: Partial<RoomPayload>): Promise<Room> {
    const { data } = await api.put<{ data: Room }>(`/rooms/${id}`, payload)
    return data.data
  },
  async addImages(id: string, formData: FormData): Promise<Room> {
    const { data } = await api.post<{ data: Room }>(`/rooms/${id}/images`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    })
    return data.data
  },
  async deleteImage(id: string, imageName: string): Promise<void> {
    await api.delete(`/rooms/${id}/images/${encodeURIComponent(imageName)}`)
  },
  async delete(id: string): Promise<void> {
    await api.delete(`/rooms/${id}`)
  },
}
