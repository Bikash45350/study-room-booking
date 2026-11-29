import { Request, Response } from "express";
import bcrypt from "bcrypt";
import jwt, { type SignOptions } from "jsonwebtoken";
import User, { IUser, UserRole } from "../models/User";
import { issueOtp, verifyOtp, otpTtlMinutes } from "../services/otpService";
import { mailConfigured, sendMail, otpEmail } from "../services/mailService";

const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
  throw new Error("JWT_SECRET is not defined in environment variables");
}
const JWT_OPTIONS: SignOptions = {
  expiresIn: (process.env.JWT_EXPIRES_IN || "7d") as SignOptions["expiresIn"],
};

interface TokenPayload {
  userId: string;
  role: UserRole;
}

const generateToken = (user: IUser): string =>
  jwt.sign(
    { userId: String(user._id), role: user.role } satisfies TokenPayload,
    JWT_SECRET,
    JWT_OPTIONS
  );

const toPublicUser = (user: IUser) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  role: user.role,
  studentId: user.studentId,
  department: user.department,
  avatar: user.avatar,
  emailVerified: user.emailVerified,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, email, password, phone, role, studentId, department } = req.body;
    if (await User.findOne({ email })) {
      res.status(400).json({ message: "A user with this email already exists" });
      return;
    }

    const user = await User.create({
      name,
      email,
      password: await bcrypt.hash(password, 10),
      phone,
      role: role || "student",
      studentId: role === "student" ? studentId : undefined,
      department,
    });

    res.status(201).json({
      data: { user: toPublicUser(user), token: generateToken(user) },
    });
  } catch (error: unknown) {
    console.error("register error:", error);
    res.status(500).json({ message: "Failed to register user" });
  }
};

export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select("+password");
    if (!user || !(await bcrypt.compare(password, user.password))) {
      res.status(401).json({ message: "Invalid email or password" });
      return;
    }
    res.json({ data: { user: toPublicUser(user), token: generateToken(user) } });
  } catch (error: unknown) {
    console.error("login error:", error);
    res.status(500).json({ message: "Failed to log in" });
  }
};

export const getMe = async (req: Request, res: Response): Promise<void> => {
  try {
    const user = await User.findById(req.user!.userId);
    if (!user) {
      res.status(404).json({ message: "User not found" });
      return;
    }
    res.json({ data: toPublicUser(user) });
  } catch {
    res.status(500).json({ message: "Failed to fetch current user" });
  }
};

export const updateProfile = async (req: Request, res: Response): Promise<void> => {
  try {
    const user = await User.findById(req.user!.userId);
    if (!user) {
      res.status(404).json({ message: "User not found" });
      return;
    }
    const { name, phone, studentId, department } = req.body;
    if (name !== undefined) user.name = name;
    if (phone !== undefined) user.phone = phone;
    if (studentId !== undefined && user.role === "student") user.studentId = studentId;
    if (department !== undefined) user.department = department;
    await user.save();
    res.json({ data: toPublicUser(user) });
  } catch {
    res.status(500).json({ message: "Failed to update profile" });
  }
};

const VERIFY_ERRORS: Record<string, string> = {
  not_found: "Invalid or expired code",
  expired: "Invalid or expired code",
  too_many_attempts: "Too many attempts. Request a new code and try again.",
  mismatch: "Invalid or expired code",
};

export const forgotPassword = async (req: Request, res: Response): Promise<void> => {
  if (!mailConfigured()) {
    res.status(503).json({ message: "Password reset email is unavailable right now. Try again later." });
    return;
  }
  try {
    const user = await User.findOne({ email: req.body.email });
    if (user) {
      const code = await issueOtp(user.id, "password_reset");
      const mail = otpEmail({ name: user.name, code, purpose: "password_reset", expiresInMinutes: otpTtlMinutes() });
      void sendMail({ to: user.email, ...mail }).catch(() => {
        console.warn("Could not send a StudySpace password reset code.");
      });
    }
    res.json({ message: "If an account exists for that email, you should receive a code." });
  } catch {
    res.status(500).json({ message: "Password reset is temporarily unavailable. Try again later." });
  }
};

export const resetPassword = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, otp, newPassword } = req.body;
    const user = await User.findOne({ email });
    if (!user) {
      res.status(400).json({ message: "Invalid or expired code" });
      return;
    }
    const result = await verifyOtp(user.id, "password_reset", otp);
    if (!result.ok) {
      res.status(400).json({ message: VERIFY_ERRORS[result.reason!] });
      return;
    }
    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();
    res.json({ message: "Password reset successful. You can now sign in." });
  } catch {
    res.status(500).json({ message: "Failed to reset password" });
  }
};

export const changePassword = async (req: Request, res: Response): Promise<void> => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user!.userId).select("+password");
    if (!user) {
      res.status(404).json({ message: "User not found" });
      return;
    }
    if (!(await bcrypt.compare(currentPassword, user.password))) {
      res.status(400).json({ message: "Current password is incorrect" });
      return;
    }
    if (currentPassword === newPassword) {
      res.status(400).json({ message: "New password must be different" });
      return;
    }
    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();
    res.json({ message: "Password changed successfully" });
  } catch {
    res.status(500).json({ message: "Failed to change password" });
  }
};

export const sendEmailVerifyOtp = async (req: Request, res: Response): Promise<void> => {
  try {
    const user = await User.findById(req.user!.userId);
    if (!user) {
      res.status(404).json({ message: "User not found" });
      return;
    }
    if (user.emailVerified) {
      res.status(400).json({ message: "Email is already verified" });
      return;
    }
    const code = await issueOtp(user.id, "email_verify");
    const mail = otpEmail({
      name: user.name,
      code,
      purpose: "email_verify",
      expiresInMinutes: otpTtlMinutes(),
    });
    await sendMail({ to: user.email, ...mail });
    res.json({ message: "Verification code sent to your email." });
  } catch {
    res.status(500).json({ message: "Failed to send verification code" });
  }
};

export const verifyEmail = async (req: Request, res: Response): Promise<void> => {
  try {
    const user = await User.findById(req.user!.userId);
    if (!user) {
      res.status(404).json({ message: "User not found" });
      return;
    }
    if (user.emailVerified) {
      res.status(400).json({ message: "Email is already verified" });
      return;
    }
    const result = await verifyOtp(user.id, "email_verify", req.body.otp);
    if (!result.ok) {
      res.status(400).json({ message: VERIFY_ERRORS[result.reason!] });
      return;
    }
    user.emailVerified = true;
    await user.save();
    res.json({ message: "Email verified successfully" });
  } catch {
    res.status(500).json({ message: "Failed to verify email" });
  }
};
