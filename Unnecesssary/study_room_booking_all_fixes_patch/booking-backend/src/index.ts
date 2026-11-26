import "dotenv/config";
import express, { type Express, type Request, type Response, type NextFunction } from "express";
import cors from "cors";
import fs from "fs";
import multer from "multer";
import dns from "dns";
import connectDB from "./config/database";
import { paths } from "./config/paths";
import authRoutes from "./routes/authRoutes";
import roomRoutes from "./routes/roomRoutes";
import bookingRoutes from "./routes/bookingRoutes";
import dashboardRoutes from "./routes/dashboardRoutes";
import { startCronJobs } from "./services/cronService";

if ((process.env.USE_PUBLIC_DNS || "false").toLowerCase() === "true") {
  dns.setServers(["8.8.8.8", "8.8.4.4"]);
}

const app: Express = express();
const PORT = Number(process.env.PORT) || 4002;

app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:3002", credentials: true }));
app.use(express.json());
app.use("/uploads", express.static(paths.uploads));

app.use("/api/auth", authRoutes);
app.use("/api/rooms", roomRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/dashboard", dashboardRoutes);

app.get("/api/health", (_req: Request, res: Response) => {
  res.json({ status: "ok", message: "StudySpace API is running" });
});

function cleanupRequestUploads(req: Request): void {
  const files = Array.isArray(req.files)
    ? req.files
    : req.files && typeof req.files === "object"
      ? Object.values(req.files).flat()
      : [];

  for (const file of files) {
    if (file.path && fs.existsSync(file.path)) fs.unlinkSync(file.path);
  }
}

app.use((err: Error, req: Request, res: Response, _next: NextFunction): void => {
  console.error("Unhandled error:", err);
  if (err instanceof multer.MulterError) {
    cleanupRequestUploads(req);
    if (err.code === "LIMIT_FILE_SIZE") {
      res.status(400).json({ message: "Each image must be under 5 MB" });
      return;
    }
    if (err.code === "LIMIT_FILE_COUNT") {
      res.status(400).json({ message: "You can upload up to 5 images at a time" });
      return;
    }
    res.status(400).json({ message: err.message });
    return;
  }
  if (err.message === "Only .jpg, .png, and .webp image files are allowed") {
    cleanupRequestUploads(req);
    res.status(400).json({ message: err.message });
    return;
  }
  if (err.name === "ValidationError") {
    res.status(400).json({ message: err.message });
    return;
  }
  if (err.name === "CastError") {
    res.status(400).json({ message: "Invalid ID format" });
    return;
  }
  res.status(500).json({ message: err.message || "Server error" });
});

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`StudySpace API running on port ${PORT}`);
    startCronJobs();
  });
});
