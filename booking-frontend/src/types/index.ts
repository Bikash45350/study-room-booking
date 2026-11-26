export type UserRole = "admin" | "student"

export interface User {
  _id: string
  name: string
  email: string
  phone: string
  role: UserRole
  studentId?: string
  department?: string
  avatar?: string
  emailVerified: boolean
  createdAt: string
  updatedAt: string
}

export interface AuthResponse {
  token: string
  user: User
}

export interface PaginationMeta {
  page: number
  limit: number
  total: number
  totalPages: number
  hasNextPage: boolean
  hasPrevPage: boolean
}

export type RoomType =
  | "individual"
  | "group"
  | "computer-lab"
  | "presentation"

export interface Room {
  _id: string
  title: string
  description: string
  building: string
  floor: string
  roomNumber: string
  roomType: RoomType
  pricePerHour: number
  amenities: string[]
  images: string[]
  admin: string | { _id: string; name: string; email: string }
  isAvailable: boolean
  capacity: number
  openingTime: string
  closingTime: string
  slotDuration: 30 | 60 | 90 | 120
  rules: string[]
  createdAt: string
  updatedAt: string
}

export interface RoomFilters {
  page?: number
  limit?: number
  search?: string
  building?: string
  roomType?: RoomType
  minPrice?: number
  maxPrice?: number
  capacity?: number
  amenities?: string
  status?: "active" | "inactive"
  sort?: "newest" | "oldest" | "price_asc" | "price_desc" | "capacity_desc"
}

export interface RoomsResponse {
  data: Room[]
  meta: PaginationMeta
}

export interface RoomPayload {
  title: string
  description: string
  building: string
  floor: string
  roomNumber: string
  roomType: RoomType
  pricePerHour: number
  capacity: number
  openingTime: string
  closingTime: string
  slotDuration: 30 | 60 | 90 | 120
  amenities: string[]
  rules: string[]
  isAvailable?: boolean
}

export type PaymentMethod = "cod" | "esewa"
export type PaymentStatus = "pending" | "paid" | "failed"

export type BookingStatus =
  | "pending"
  | "confirmed"
  | "cancelled"
  | "completed"

export interface Booking {
  _id: string
  room: Room
  student: User
  startTime: string
  endTime: string
  attendees: number
  purpose: string
  totalPrice: number
  status: BookingStatus
  paymentMethod: PaymentMethod
  paymentStatus: PaymentStatus
  transactionId?: string
  cancellationReason?: string
  createdAt: string
  updatedAt: string
}

export interface BookingFilters {
  page?: number
  limit?: number
  status?: BookingStatus
}

export interface BookingsResponse {
  data: Booking[]
  meta: PaginationMeta
}

export interface CreateBookingPayload {
  room: string
  startTime: string
  endTime: string
  attendees: number
  purpose: string
  paymentMethod: PaymentMethod
}

export interface AvailabilitySlot {
  _id: string
  startTime: string
  endTime: string
  status: "pending" | "confirmed"
}

export interface AdminStats {
  totalRooms: number
  availableRooms: number
  totalBookings: number
  pendingBookings: number
  confirmedBookings: number
  completedBookings: number
  totalRevenue: number
  totalHours: number
  activeStudents: number
}

export interface StudentStats {
  totalBookings: number
  pendingBookings: number
  confirmedBookings: number
  upcomingBookings: number
  hoursBooked: number
  totalSpent: number
}

export interface EsewaInitiationResponse {
  paymentUrl: string
  payload: Record<string, string | number>
}
