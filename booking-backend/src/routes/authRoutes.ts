import { Router } from "express";
import {
  register,
  login,
  getMe,
  updateProfile,
  forgotPassword,
  resetPassword,
  changePassword,
  sendEmailVerifyOtp,
  verifyEmail,
} from "../controllers/authController";
import { requireAuth } from "../middleware/auth";
import { validateResult } from "../middleware/validate";
import {
  registerValidator,
  loginValidator,
  updateProfileValidator,
  forgotPasswordValidator,
  resetPasswordValidator,
  changePasswordValidator,
  verifyEmailValidator,
} from "../validators/auth.validator";

const router = Router();
router.post("/register", registerValidator, validateResult, register);
router.post("/login", loginValidator, validateResult, login);
router.post("/forgot-password", forgotPasswordValidator, validateResult, forgotPassword);
router.post("/reset-password", resetPasswordValidator, validateResult, resetPassword);
router.get("/me", requireAuth, getMe);
router.put("/profile", requireAuth, updateProfileValidator, validateResult, updateProfile);
router.post("/change-password", requireAuth, changePasswordValidator, validateResult, changePassword);
router.post("/send-email-verify-otp", requireAuth, sendEmailVerifyOtp);
router.post("/verify-email", requireAuth, verifyEmailValidator, validateResult, verifyEmail);
export default router;
