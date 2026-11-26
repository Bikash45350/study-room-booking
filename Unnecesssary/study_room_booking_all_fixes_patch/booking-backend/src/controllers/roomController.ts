import { Request, Response } from "express";
import fs from "fs";
import path from "path";
import Room, { IRoom, RoomType } from "../models/Room";
import Booking from "../models/Booking";
import { paths } from "../config/paths";

const MAX_ROOM_IMAGES = 5;

function parseStringArray(input: unknown): string[] {
  if (Array.isArray(input)) {
    return input
      .filter((item): item is string => typeof item === "string")
      .map((item) => item.trim())
      .filter(Boolean);
  }

  if (typeof input !== "string" || !input.trim()) return [];

  try {
    const parsed: unknown = JSON.parse(input);
    if (Array.isArray(parsed)) {
      return parsed
        .filter((item): item is string => typeof item === "string")
        .map((item) => item.trim())
        .filter(Boolean);
    }
  } catch {
    // Multipart forms may send comma-separated values.
  }

  return input
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function parseBoolean(input: unknown, fallback: boolean): boolean {
  if (typeof input === "boolean") return input;
  if (typeof input === "string") {
    if (input.toLowerCase() === "true") return true;
    if (input.toLowerCase() === "false") return false;
  }
  return fallback;
}

function removeFiles(filenames: string[]): void {
  for (const filename of filenames) {
    const safeFilename = path.basename(filename);
    const target = path.join(paths.roomImages, safeFilename);
    if (fs.existsSync(target)) fs.unlinkSync(target);
  }
}

export const createRoom = async (
  req: Request,
  res: Response
): Promise<void> => {
  const files = (req.files as Express.Multer.File[]) || [];

  try {
    const {
      title,
      description,
      building,
      floor,
      roomNumber,
      roomType,
      pricePerHour,
      capacity,
      openingTime,
      closingTime,
      slotDuration,
      amenities,
      rules,
      isAvailable,
    } = req.body;

    const room = await Room.create({
      title,
      description,
      building,
      floor,
      roomNumber,
      roomType,
      pricePerHour,
      capacity,
      openingTime,
      closingTime,
      slotDuration,
      amenities: parseStringArray(amenities),
      rules: parseStringArray(rules),
      images: files.map((file) => file.filename),
      admin: req.user!.userId,
      // FormData sends booleans as strings, so convert "false" correctly.
      isAvailable: parseBoolean(isAvailable, true),
    });

    res.status(201).json({ data: room });
  } catch (error: unknown) {
    removeFiles(files.map((file) => file.filename));
    console.error("createRoom error:", error);

    if ((error as { code?: number }).code === 11000) {
      res.status(409).json({
        message: "A room with this building and room number already exists",
      });
      return;
    }

    res.status(500).json({ message: "Failed to create study room" });
  }
};

export const getRooms = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const {
      building,
      roomType,
      minPrice,
      maxPrice,
      capacity,
      amenities,
      search,
      sort,
      page,
      limit,
    } = req.query as Record<string, string | undefined>;

    const filter: Record<string, unknown> = { isAvailable: true };
    if (building) filter.building = { $regex: building, $options: "i" };
    if (roomType) filter.roomType = roomType;
    if (capacity) filter.capacity = { $gte: Number(capacity) };

    if (minPrice !== undefined || maxPrice !== undefined) {
      const range: Record<string, number> = {};
      if (minPrice !== undefined) range.$gte = Number(minPrice);
      if (maxPrice !== undefined) range.$lte = Number(maxPrice);
      filter.pricePerHour = range;
    }

    if (amenities) {
      filter.amenities = {
        $all: amenities
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
      };
    }

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
        { building: { $regex: search, $options: "i" } },
        { roomNumber: { $regex: search, $options: "i" } },
      ];
    }

    let sortOption: Record<string, 1 | -1> = { createdAt: -1 };
    if (sort === "price_asc") sortOption = { pricePerHour: 1 };
    else if (sort === "price_desc") sortOption = { pricePerHour: -1 };
    else if (sort === "capacity_desc") sortOption = { capacity: -1 };
    else if (sort === "oldest") sortOption = { createdAt: 1 };

    const pageNum = Number(page) || 1;
    const limitNum = Number(limit) || 12;
    const skip = (pageNum - 1) * limitNum;

    const [rooms, total] = await Promise.all([
      Room.find(filter)
        .populate("admin", "name email")
        .sort(sortOption)
        .skip(skip)
        .limit(limitNum),
      Room.countDocuments(filter),
    ]);

    const totalPages = Math.ceil(total / limitNum);
    res.json({
      data: rooms,
      meta: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages,
        hasNextPage: pageNum < totalPages,
        hasPrevPage: pageNum > 1,
      },
    });
  } catch (error: unknown) {
    console.error("getRooms error:", error);
    res.status(500).json({ message: "Failed to fetch study rooms" });
  }
};

export const getAdminRooms = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { search, status, roomType, sort, page, limit } =
      req.query as Record<string, string | undefined>;
    const filter: Record<string, unknown> = {};

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { building: { $regex: search, $options: "i" } },
        { roomNumber: { $regex: search, $options: "i" } },
      ];
    }

    if (status === "active") filter.isAvailable = true;
    if (status === "inactive") filter.isAvailable = false;
    if (roomType) filter.roomType = roomType as RoomType;

    let sortOption: Record<string, 1 | -1> = { createdAt: -1 };
    if (sort === "price_asc") sortOption = { pricePerHour: 1 };
    else if (sort === "price_desc") sortOption = { pricePerHour: -1 };
    else if (sort === "oldest") sortOption = { createdAt: 1 };

    const pageNum = Number(page) || 1;
    const limitNum = Number(limit) || 10;
    const skip = (pageNum - 1) * limitNum;

    const [rooms, total] = await Promise.all([
      Room.find(filter).sort(sortOption).skip(skip).limit(limitNum),
      Room.countDocuments(filter),
    ]);

    const totalPages = Math.ceil(total / limitNum);
    res.json({
      data: rooms,
      meta: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages,
        hasNextPage: pageNum < totalPages,
        hasPrevPage: pageNum > 1,
      },
    });
  } catch (error: unknown) {
    console.error("getAdminRooms error:", error);
    res.status(500).json({ message: "Failed to fetch study rooms" });
  }
};

export const getRoomById = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const room = await Room.findById(req.params.id).populate(
      "admin",
      "name email"
    );

    if (!room) {
      res.status(404).json({ message: "Study room not found" });
      return;
    }

    res.json({ data: room });
  } catch (error: unknown) {
    console.error("getRoomById error:", error);
    res.status(500).json({ message: "Failed to fetch study room" });
  }
};

export const updateRoom = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const room = await Room.findById(req.params.id);
    if (!room) {
      res.status(404).json({ message: "Study room not found" });
      return;
    }

    const editable: Array<keyof IRoom> = [
      "title",
      "description",
      "building",
      "floor",
      "roomNumber",
      "roomType",
      "pricePerHour",
      "capacity",
      "openingTime",
      "closingTime",
      "slotDuration",
      "isAvailable",
    ];

    for (const field of editable) {
      if (req.body[field] !== undefined) {
        (room as unknown as Record<string, unknown>)[field as string] =
          req.body[field];
      }
    }

    if (req.body.amenities !== undefined) {
      room.amenities = parseStringArray(req.body.amenities);
    }
    if (req.body.rules !== undefined) {
      room.rules = parseStringArray(req.body.rules);
    }

    if (room.closingTime <= room.openingTime) {
      res.status(400).json({
        message: "Closing time must be after opening time",
      });
      return;
    }

    await room.save();
    res.json({ data: room });
  } catch (error: unknown) {
    console.error("updateRoom error:", error);

    if ((error as { code?: number }).code === 11000) {
      res.status(409).json({
        message: "A room with this building and room number already exists",
      });
      return;
    }

    res.status(500).json({ message: "Failed to update study room" });
  }
};

export const addRoomImages = async (
  req: Request,
  res: Response
): Promise<void> => {
  const files = (req.files as Express.Multer.File[]) || [];

  try {
    const room = await Room.findById(req.params.id);
    if (!room) {
      removeFiles(files.map((file) => file.filename));
      res.status(404).json({ message: "Study room not found" });
      return;
    }

    if (!files.length) {
      res.status(400).json({ message: "No images provided" });
      return;
    }

    if (room.images.length + files.length > MAX_ROOM_IMAGES) {
      removeFiles(files.map((file) => file.filename));
      res.status(400).json({
        message: `A room can have at most ${MAX_ROOM_IMAGES} images`,
      });
      return;
    }

    room.images.push(...files.map((file) => file.filename));
    await room.save();
    res.json({ data: room });
  } catch (error: unknown) {
    removeFiles(files.map((file) => file.filename));
    console.error("addRoomImages error:", error);
    res.status(500).json({ message: "Failed to add images" });
  }
};

export const deleteRoomImage = async (
  req: Request<{ id: string; imageName: string }>,
  res: Response
): Promise<void> => {
  try {
    const room = await Room.findById(req.params.id);
    if (!room || !room.images.includes(req.params.imageName)) {
      res.status(404).json({ message: "Image not found" });
      return;
    }

    removeFiles([req.params.imageName]);
    room.images = room.images.filter(
      (image) => image !== req.params.imageName
    );
    await room.save();
    res.status(204).send();
  } catch (error: unknown) {
    console.error("deleteRoomImage error:", error);
    res.status(500).json({ message: "Failed to delete image" });
  }
};

export const deleteRoom = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const room = await Room.findById(req.params.id);
    if (!room) {
      res.status(404).json({ message: "Study room not found" });
      return;
    }

    const activeBookings = await Booking.countDocuments({
      room: room._id,
      status: { $in: ["pending", "confirmed"] },
      endTime: { $gt: new Date() },
    });

    if (activeBookings > 0) {
      res.status(409).json({
        message: "Cancel future bookings before deleting this room",
      });
      return;
    }

    // Prevent broken booking cards after a room is permanently removed.
    // Active future bookings are blocked above; old/cancelled records are
    // removed together with the room in this classroom application.
    await Booking.deleteMany({ room: room._id });
    removeFiles(room.images);
    await room.deleteOne();

    res.status(204).send();
  } catch (error: unknown) {
    console.error("deleteRoom error:", error);
    res.status(500).json({ message: "Failed to delete study room" });
  }
};
