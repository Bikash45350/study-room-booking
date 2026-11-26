import { body } from "express-validator";

export const registerValidator = [
  body("name").exists({ checkFalsy: true }).withMessage("Name is required").bail().isString().trim().isLength({ min: 2, max: 50 }).withMessage("Name must be 2-50 characters"),
  body("email").exists({ checkFalsy: true }).withMessage("Email is required").bail().isEmail().withMessage("Please provide a valid email").normalizeEmail(),
  body("password").exists({ checkFalsy: true }).withMessage("Password is required").bail().isLength({ min: 6, max: 100 }).withMessage("Password must be at least 6 characters"),
  body("phone").exists({ checkFalsy: true }).withMessage("Phone number is required").bail().isString().trim().isLength({ min: 7, max: 20 }).withMessage("Phone number must be 7-20 characters"),
  body("role").optional().isIn(["admin", "student"]).withMessage("Role must be admin or student"),
  body("studentId").optional().isString().trim().isLength({ max: 40 }).withMessage("Student ID is too long"),
  body("department").optional().isString().trim().isLength({ max: 100 }).withMessage("Department is too long"),
];

export const loginValidator = [
  body("email").exists({ checkFalsy: true }).withMessage("Email is required").bail().isEmail().withMessage("Please provide a valid email").normalizeEmail(),
  body("password").exists({ checkFalsy: true }).withMessage("Password is required"),
];

export const updateProfileValidator = [
  body("name").optional().isString().trim().isLength({ min: 2, max: 50 }).withMessage("Name must be 2-50 characters"),
  body("phone").optional().isString().trim().isLength({ min: 7, max: 20 }).withMessage("Phone number must be 7-20 characters"),
  body("studentId").optional().isString().trim().isLength({ max: 40 }).withMessage("Student ID is too long"),
  body("department").optional().isString().trim().isLength({ max: 100 }).withMessage("Department is too long"),
];

export const forgotPasswordValidator = [body("email").exists({ checkFalsy: true }).withMessage("Email is required").bail().isEmail().withMessage("Please provide a valid email").normalizeEmail()];
export const resetPasswordValidator = [
  ...forgotPasswordValidator,
  body("otp").exists({ checkFalsy: true }).withMessage("Verification code is required").bail().matches(/^\d{6}$/).withMessage("Code must be 6 digits"),
  body("newPassword").exists({ checkFalsy: true }).withMessage("New password is required").bail().isLength({ min: 6, max: 100 }).withMessage("Password must be at least 6 characters"),
];
export const changePasswordValidator = [
  body("currentPassword").exists({ checkFalsy: true }).withMessage("Current password is required"),
  body("newPassword").exists({ checkFalsy: true }).withMessage("New password is required").bail().isLength({ min: 6, max: 100 }).withMessage("Password must be at least 6 characters"),
];
export const verifyEmailValidator = [body("otp").exists({ checkFalsy: true }).withMessage("Verification code is required").bail().matches(/^\d{6}$/).withMessage("Code must be 6 digits")];
