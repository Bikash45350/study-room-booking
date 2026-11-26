import { Router } from "express";
import {
  esewaFailureCallback,
  esewaSuccessCallback,
  initiateEsewaPayment,
} from "../controllers/paymentController";
import { requireAuth, requireRole } from "../middleware/auth";
import { validateResult } from "../middleware/validate";
import { initiatePaymentValidator } from "../validators/payment.validator";

const router = Router();

router.post(
  "/initiate",
  requireAuth,
  requireRole("student"),
  initiatePaymentValidator,
  validateResult,
  initiateEsewaPayment
);

// eSewa calls these routes without the StudySpace JWT. The success route
// verifies the transaction with eSewa's status API before updating MongoDB.
router.get("/esewa/callback/success", esewaSuccessCallback);
router.get("/esewa/callback/failure", esewaFailureCallback);

export default router;
