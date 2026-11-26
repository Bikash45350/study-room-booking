import { body, param, query } from "express-validator";

const roomIdParam = param("id")
  .isMongoId()
  .withMessage("Invalid room ID format");
const timePattern = /^([01]\d|2[0-3]):[0-5]\d$/;
const slotDurations = ["30", "60", "90", "120", 30, 60, 90, 120];

const closingAfterOpening = body("closingTime").custom(
  (closingTime: string | undefined, { req }) => {
    const openingTime = req.body.openingTime;
    if (!openingTime || !closingTime) return true;
    if (closingTime <= openingTime) {
      throw new Error("Closing time must be after opening time");
    }
    return true;
  }
);

export const createRoomValidator = [
  body("title")
    .exists({ checkFalsy: true })
    .withMessage("Title is required")
    .bail()
    .isString()
    .trim()
    .isLength({ min: 3, max: 100 })
    .withMessage("Title must be 3-100 characters"),
  body("description")
    .exists({ checkFalsy: true })
    .withMessage("Description is required")
    .bail()
    .isString()
    .trim()
    .isLength({ min: 10, max: 1500 })
    .withMessage("Description must be 10-1500 characters"),
  body("building")
    .exists({ checkFalsy: true })
    .withMessage("Building is required")
    .bail()
    .isString()
    .trim()
    .isLength({ max: 100 })
    .withMessage("Building is too long"),
  body("floor")
    .exists({ checkFalsy: true })
    .withMessage("Floor is required")
    .bail()
    .isString()
    .trim()
    .isLength({ max: 30 })
    .withMessage("Floor is too long"),
  body("roomNumber")
    .exists({ checkFalsy: true })
    .withMessage("Room number is required")
    .bail()
    .isString()
    .trim()
    .isLength({ max: 30 })
    .withMessage("Room number is too long"),
  body("roomType")
    .exists({ checkFalsy: true })
    .withMessage("Room type is required")
    .bail()
    .isIn(["individual", "group", "computer-lab", "presentation"])
    .withMessage("Invalid room type"),
  body("pricePerHour")
    .exists()
    .withMessage("Hourly rate is required")
    .bail()
    .isFloat({ min: 0 })
    .withMessage("Hourly rate cannot be negative")
    .toFloat(),
  body("capacity")
    .exists({ checkFalsy: true })
    .withMessage("Capacity is required")
    .bail()
    .isInt({ min: 1, max: 100 })
    .withMessage("Capacity must be 1-100")
    .toInt(),
  body("openingTime")
    .exists({ checkFalsy: true })
    .withMessage("Opening time is required")
    .bail()
    .matches(timePattern)
    .withMessage("Opening time must use HH:MM"),
  body("closingTime")
    .exists({ checkFalsy: true })
    .withMessage("Closing time is required")
    .bail()
    .matches(timePattern)
    .withMessage("Closing time must use HH:MM"),
  closingAfterOpening,
  body("slotDuration")
    .exists({ checkFalsy: true })
    .withMessage("Slot duration is required")
    .bail()
    .isIn(slotDurations)
    .withMessage("Slot duration must be 30, 60, 90 or 120 minutes")
    .toInt(),
  body("isAvailable")
    .optional()
    .isBoolean()
    .withMessage("Availability must be true or false")
    .toBoolean(),
  body("amenities")
    .optional()
    .isString()
    .withMessage("Amenities must be sent as JSON or comma-separated text"),
  body("rules")
    .optional()
    .isString()
    .withMessage("Rules must be sent as JSON or comma-separated text"),
];

export const updateRoomValidator = [
  roomIdParam,
  body("title")
    .optional()
    .isString()
    .trim()
    .isLength({ min: 3, max: 100 })
    .withMessage("Title must be 3-100 characters"),
  body("description")
    .optional()
    .isString()
    .trim()
    .isLength({ min: 10, max: 1500 })
    .withMessage("Description must be 10-1500 characters"),
  body("building")
    .optional()
    .isString()
    .trim()
    .isLength({ max: 100 })
    .withMessage("Building is too long"),
  body("floor")
    .optional()
    .isString()
    .trim()
    .isLength({ max: 30 })
    .withMessage("Floor is too long"),
  body("roomNumber")
    .optional()
    .isString()
    .trim()
    .isLength({ max: 30 })
    .withMessage("Room number is too long"),
  body("roomType")
    .optional()
    .isIn(["individual", "group", "computer-lab", "presentation"])
    .withMessage("Invalid room type"),
  body("pricePerHour")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Hourly rate cannot be negative")
    .toFloat(),
  body("capacity")
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage("Capacity must be 1-100")
    .toInt(),
  body("openingTime")
    .optional()
    .matches(timePattern)
    .withMessage("Opening time must use HH:MM"),
  body("closingTime")
    .optional()
    .matches(timePattern)
    .withMessage("Closing time must use HH:MM"),
  closingAfterOpening,
  body("slotDuration")
    .optional()
    .isIn(slotDurations)
    .withMessage("Invalid slot duration")
    .toInt(),
  body("isAvailable")
    .optional()
    .isBoolean()
    .withMessage("Availability must be true or false")
    .toBoolean(),
  body("amenities")
    .optional()
    .isArray()
    .withMessage("Amenities must be an array"),
  body("rules").optional().isArray().withMessage("Rules must be an array"),
];

export const listRoomsValidator = [
  query("building")
    .optional()
    .isString()
    .trim()
    .isLength({ max: 100 })
    .withMessage("Building is too long"),
  query("roomType")
    .optional()
    .isIn(["individual", "group", "computer-lab", "presentation"])
    .withMessage("Invalid room type"),
  query("minPrice")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Minimum price must be non-negative"),
  query("maxPrice")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Maximum price must be non-negative"),
  query("capacity")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Capacity must be positive"),
  query("search")
    .optional()
    .isString()
    .trim()
    .isLength({ max: 100 })
    .withMessage("Search is too long"),
  query("sort")
    .optional()
    .isIn(["price_asc", "price_desc", "capacity_desc", "newest", "oldest"])
    .withMessage("Invalid sort option"),
  query("page")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Page must be positive"),
  query("limit")
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage("Limit must be 1-100"),
];

export const adminRoomsValidator = [
  query("status")
    .optional()
    .isIn(["active", "inactive"])
    .withMessage("Status must be active or inactive"),
  ...listRoomsValidator,
];

export const roomIdValidator = [roomIdParam];
export const roomImageDeleteValidator = [
  roomIdParam,
  param("imageName")
    .matches(/^[a-zA-Z0-9._-]+$/)
    .withMessage("Invalid image name"),
];
