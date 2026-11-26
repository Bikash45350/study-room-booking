import { Router } from "express";
import upload from "../middleware/upload";
import { requireAuth, requireRole } from "../middleware/auth";
import { validateResult } from "../middleware/validate";
import {
  createRoom,
  getRooms,
  getAdminRooms,
  getRoomById,
  updateRoom,
  addRoomImages,
  deleteRoomImage,
  deleteRoom,
} from "../controllers/roomController";
import {
  createRoomValidator,
  updateRoomValidator,
  listRoomsValidator,
  adminRoomsValidator,
  roomIdValidator,
  roomImageDeleteValidator,
} from "../validators/room.validator";

const router = Router();
router.get("/", listRoomsValidator, validateResult, getRooms);
router.get("/admin", requireAuth, requireRole("admin"), adminRoomsValidator, validateResult, getAdminRooms);
router.get("/:id", roomIdValidator, validateResult, getRoomById);
router.post("/", requireAuth, requireRole("admin"), upload.array("images", 5), createRoomValidator, validateResult, createRoom);
router.put("/:id", requireAuth, requireRole("admin"), updateRoomValidator, validateResult, updateRoom);
router.post("/:id/images", requireAuth, requireRole("admin"), roomIdValidator, validateResult, upload.array("images", 5), addRoomImages);
router.delete("/:id/images/:imageName", requireAuth, requireRole("admin"), roomImageDeleteValidator, validateResult, deleteRoomImage);
router.delete("/:id", requireAuth, requireRole("admin"), roomIdValidator, validateResult, deleteRoom);
export default router;
