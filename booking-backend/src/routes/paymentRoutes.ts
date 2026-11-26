import { Router } from "express"

import {
  esewaFailureCallback,
  esewaSuccessCallback,
  initiateEsewaPayment,
} from "../controllers/paymentController"

import {
  requireAuth,
  requireRole,
} from "../middleware/auth"

import { validateResult } from "../middleware/validate"

import {
  initiatePaymentValidator,
} from "../validators/payment.validator"

const router = Router()

router.post(
  "/esewa/initiate",
  requireAuth,
  requireRole("student"),
  initiatePaymentValidator,
  validateResult,
  initiateEsewaPayment
)

router.get(
  "/esewa/callback/success",
  esewaSuccessCallback
)

router.get(
  "/esewa/callback/failure",
  esewaFailureCallback
)

export default router