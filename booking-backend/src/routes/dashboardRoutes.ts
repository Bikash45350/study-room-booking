import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/auth";
import { getAdminStats, getAdminRecentBookings, getStudentStats } from "../controllers/dashboardController";

const router = Router();
router.get("/admin/stats", requireAuth, requireRole("admin"), getAdminStats);
router.get("/admin/recent-bookings", requireAuth, requireRole("admin"), getAdminRecentBookings);
router.get("/student/stats", requireAuth, requireRole("student"), getStudentStats);
export default router;
