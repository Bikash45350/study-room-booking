import path from "path";

export const APP_ROOT = path.resolve(__dirname, "..", "..");

export const paths = {
  root: APP_ROOT,
  uploads: path.join(APP_ROOT, "uploads"),
  roomImages: path.join(APP_ROOT, "uploads", "study-rooms"),
} as const;
