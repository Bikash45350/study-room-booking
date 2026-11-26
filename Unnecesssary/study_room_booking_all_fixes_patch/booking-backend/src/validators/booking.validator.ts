import { body, param, query } from "express-validator";

const bookingIdParam = param("id").isMongoId().withMessage("Invalid booking ID format");

export const createBookingValidator = [
  body("room").exists({ checkFalsy: true }).withMessage("Room is required").bail().isMongoId().withMessage("Valid room ID required"),
  body("startTime").exists({ checkFalsy: true }).withMessage("Start time is required").bail().isISO8601().withMessage("Valid start time required").toDate(),
  body("endTime").exists({ checkFalsy: true }).withMessage("End time is required").bail().isISO8601().withMessage("Valid end time required").toDate(),
  body("attendees").exists({ checkFalsy: true }).withMessage("Attendee count is required").bail().isInt({ min: 1, max: 100 }).withMessage("Attendees must be 1-100").toInt(),
  body("purpose").exists({ checkFalsy: true }).withMessage("Purpose is required").bail().isString().trim().isLength({ min: 3, max: 300 }).withMessage("Purpose must be 3-300 characters"),
  body("timezoneOffset")
    .optional()
    .isInt({ min: -840, max: 840 })
    .withMessage("Invalid timezone offset")
    .toInt(),
];

export const updateBookingStatusValidator = [
  bookingIdParam,
  body("status").exists({ checkFalsy: true }).withMessage("Status is required").bail().isIn(["confirmed", "cancelled"]).withMessage("Status must be confirmed or cancelled"),
  body("cancellationReason").optional().isString().trim().isLength({ max: 500 }).withMessage("Cancellation reason is too long"),
];

export const listBookingsValidator = [
  query("status").optional().isIn(["pending", "confirmed", "cancelled", "completed"]).withMessage("Invalid booking status"),
  query("page").optional().isInt({ min: 1 }).withMessage("Page must be positive"),
  query("limit").optional().isInt({ min: 1, max: 100 }).withMessage("Limit must be 1-100"),
];

export const bookingIdValidator = [bookingIdParam];
export const availabilityValidator = [
  param("roomId").isMongoId().withMessage("Invalid room ID format"),
  query("date")
    .exists({ checkFalsy: true })
    .withMessage("Date is required")
    .bail()
    .isISO8601({ strict: true })
    .withMessage("Date must use YYYY-MM-DD"),
  query("timezoneOffset")
    .optional()
    .isInt({ min: -840, max: 840 })
    .withMessage("Invalid timezone offset")
    .toInt(),
];
