import { z } from "zod"

export const loginSchema = z.object({
  email: z.string().min(1, "Email is required").email("Enter a valid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
})

export const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(50),
  email: z.string().min(1, "Email is required").email("Enter a valid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  phone: z.string().min(7, "Phone number must be at least 7 characters").max(20),
  role: z.enum(["student", "admin"]),
  studentId: z.string().max(40).optional(),
  department: z.string().max(100).optional(),
})

export const roomSchema = z
  .object({
    title: z.string().min(3, "Title must be at least 3 characters").max(100),
    description: z.string().min(10, "Description must be at least 10 characters").max(1500),
    building: z.string().min(2, "Building is required").max(100),
    floor: z.string().min(1, "Floor is required").max(30),
    roomNumber: z.string().min(1, "Room number is required").max(30),
    roomType: z.enum(["individual", "group", "computer-lab", "presentation"]),
    pricePerHour: z.number().min(0, "Hourly rate cannot be negative"),
    capacity: z.number().int().min(1).max(100),
    openingTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Use HH:MM"),
    closingTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Use HH:MM"),
    slotDuration: z.number().refine((value) => [30, 60, 90, 120].includes(value), {
      message: "Choose a valid slot duration",
    }),
    amenitiesText: z.string(),
    rulesText: z.string(),
    isAvailable: z.boolean(),
  })
  .refine((data) => data.closingTime > data.openingTime, {
    message: "Closing time must be after opening time",
    path: ["closingTime"],
  })

export const bookingSchema = z
  .object({
    startTime: z
      .string()
      .min(1, "Start time is required"),

    endTime: z
      .string()
      .min(1, "End time is required"),

    attendees: z
      .number()
      .int()
      .min(1, "At least one attendee is required"),

    purpose: z
      .string()
      .trim()
      .min(
        3,
        "Please provide the booking purpose"
      ),

    paymentMethod: z
      .enum(["cod", "esewa"])
      .default("cod"),
  })
  .refine((data) => new Date(data.endTime) > new Date(data.startTime), {
    message: "End time must be after start time",
    path: ["endTime"],
  })

export type LoginFormValues = z.infer<typeof loginSchema>
export type RegisterFormValues = z.infer<typeof registerSchema>
export type RoomFormValues = z.infer<typeof roomSchema>
export type BookingFormValues = z.infer<typeof bookingSchema>
