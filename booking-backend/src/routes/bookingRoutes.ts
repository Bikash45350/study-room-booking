import { Router } from "express"

import {
  requireAuth,
  requireRole,
} from "../middleware/auth"

import {
  validateResult,
} from "../middleware/validate"

import {
  createBooking,
  getBookingById,
  getMyBookings,
  getAdminBookings,
  updateBookingStatus,
  getRoomAvailability,
  markBookingPaid,
} from "../controllers/bookingController"

import {
  createBookingValidator,
  updateBookingStatusValidator,
  listBookingsValidator,
  bookingIdValidator,
  availabilityValidator,
} from "../validators/booking.validator"

const router = Router()

router.get(
  "/availability/:roomId",
  availabilityValidator,
  validateResult,
  getRoomAvailability
)

router.post(
  "/",
  requireAuth,
  requireRole("student"),
  createBookingValidator,
  validateResult,
  createBooking
)

router.get(
  "/my",
  requireAuth,
  listBookingsValidator,
  validateResult,
  getMyBookings
)

router.get(
  "/admin",
  requireAuth,
  requireRole("admin"),
  listBookingsValidator,
  validateResult,
  getAdminBookings
)

router.get(
  "/:id",
  requireAuth,
  bookingIdValidator,
  validateResult,
  getBookingById
)

router.patch(
  "/:id/status",
  requireAuth,
  updateBookingStatusValidator,
  validateResult,
  updateBookingStatus
)

router.patch(
  "/:id/mark-paid",
  requireAuth,
  requireRole("admin"),
  bookingIdValidator,
  validateResult,
  markBookingPaid
)

export default router