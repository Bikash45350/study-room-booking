import { body } from "express-validator";

export const initiatePaymentValidator = [
  body("bookingId")
    .exists({ checkFalsy: true })
    .withMessage("Booking ID is required")
    .bail()
    .isMongoId()
    .withMessage("Valid booking ID required"),
];
