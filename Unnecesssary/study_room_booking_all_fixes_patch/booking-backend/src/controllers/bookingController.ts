import { Request, Response } from "express";
import mongoose from "mongoose";
import Booking, { BookingStatus, IBooking } from "../models/Booking";
import Room, { IRoom } from "../models/Room";
import User from "../models/User";
import {
  sendMail,
  newBookingAdminEmail,
  bookingStatusStudentEmail,
} from "../services/mailService";

const HOUR_MS = 60 * 60 * 1000;
const MAX_BOOKING_HOURS = 6;

function timeToMinutes(value: string): number {
  const [hours, minutes] = value.split(":").map(Number);
  return hours * 60 + minutes;
}

function localParts(value: Date, timezoneOffset: number) {
  // timezoneOffset follows JavaScript's getTimezoneOffset(): UTC - local.
  const shifted = new Date(value.getTime() - timezoneOffset * 60 * 1000);
  return {
    year: shifted.getUTCFullYear(),
    month: shifted.getUTCMonth(),
    day: shifted.getUTCDate(),
    minutes: shifted.getUTCHours() * 60 + shifted.getUTCMinutes(),
  };
}

function validateRoomSchedule(
  room: IRoom,
  startTime: Date,
  endTime: Date,
  timezoneOffset: number
): string | null {
  const startParts = localParts(startTime, timezoneOffset);
  const endParts = localParts(endTime, timezoneOffset);

  if (
    startParts.year !== endParts.year ||
    startParts.month !== endParts.month ||
    startParts.day !== endParts.day
  ) {
    return "A booking must start and end on the same day";
  }

  const opening = timeToMinutes(room.openingTime);
  const closing = timeToMinutes(room.closingTime);
  const start = startParts.minutes;
  const end = endParts.minutes;

  if (start < opening || end > closing) {
    return `Bookings must be between ${room.openingTime} and ${room.closingTime}`;
  }

  if (
    (start - opening) % room.slotDuration !== 0 ||
    (end - opening) % room.slotDuration !== 0
  ) {
    return `Start and end times must follow ${room.slotDuration}-minute slots`;
  }

  return null;
}

export const createBooking = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const {
      room: roomId,
      startTime,
      endTime,
      attendees,
      purpose,
      timezoneOffset = 0,
    } = req.body as {
      room: string;
      startTime: Date;
      endTime: Date;
      attendees: number;
      purpose: string;
      timezoneOffset?: number;
    };

    const now = new Date();
    if (startTime <= now) {
      res.status(400).json({ message: "Start time must be in the future" });
      return;
    }

    if (endTime <= startTime) {
      res.status(400).json({ message: "End time must be after start time" });
      return;
    }

    const durationHours =
      (endTime.getTime() - startTime.getTime()) / HOUR_MS;
    if (durationHours > MAX_BOOKING_HOURS) {
      res.status(400).json({
        message: `A booking cannot exceed ${MAX_BOOKING_HOURS} hours`,
      });
      return;
    }

    const room = await Room.findById(roomId);
    if (!room) {
      res.status(404).json({ message: "Study room not found" });
      return;
    }

    if (!room.isAvailable) {
      res
        .status(400)
        .json({ message: "This study room is currently unavailable" });
      return;
    }

    if (attendees > room.capacity) {
      res.status(400).json({
        message: `This room supports up to ${room.capacity} attendees`,
      });
      return;
    }

    const scheduleError = validateRoomSchedule(
      room,
      startTime,
      endTime,
      timezoneOffset
    );
    if (scheduleError) {
      res.status(400).json({ message: scheduleError });
      return;
    }

    const roomConflict = await Booking.findOne({
      room: roomId,
      startTime: { $lt: endTime },
      endTime: { $gt: startTime },
      status: { $in: ["pending", "confirmed"] },
    });
    if (roomConflict) {
      res.status(409).json({
        message: "This room is already reserved for the selected time",
      });
      return;
    }

    const studentConflict = await Booking.findOne({
      student: req.user!.userId,
      startTime: { $lt: endTime },
      endTime: { $gt: startTime },
      status: { $in: ["pending", "confirmed"] },
    });
    if (studentConflict) {
      res.status(409).json({
        message: "You already have another booking during this time",
      });
      return;
    }

    const totalPrice =
      Math.round(durationHours * room.pricePerHour * 100) / 100;

    const booking = await Booking.create({
      room: roomId,
      student: req.user!.userId,
      startTime,
      endTime,
      attendees,
      purpose,
      totalPrice,
      status: "pending",
    });

    const populated = await Booking.findById(booking._id)
      .populate(
        "room",
        "title building floor roomNumber roomType pricePerHour images admin"
      )
      .populate("student", "name email phone studentId department");

    void notifyAdmin(populated).catch((error) =>
      console.error("booking email failed:", error)
    );

    res.status(201).json({ data: populated });
  } catch (error: unknown) {
    console.error("createBooking error:", error);
    res.status(500).json({ message: "Failed to create booking" });
  }
};

async function notifyAdmin(booking: IBooking | null): Promise<void> {
  if (!booking || !booking.room || !booking.student) return;

  const room = booking.room as unknown as IRoom;
  const admin = await User.findById(room.admin);
  const student = booking.student as unknown as {
    name: string;
    email: string;
  };

  if (!admin || !student?.email) return;

  const mail = newBookingAdminEmail({
    adminName: admin.name,
    studentName: student.name,
    studentEmail: student.email,
    roomTitle: room.title,
    startTime: booking.startTime,
    endTime: booking.endTime,
    attendees: booking.attendees,
    purpose: booking.purpose,
  });

  await sendMail({ to: admin.email, ...mail });
}

export const getBookingById = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate(
        "room",
        "title description building floor roomNumber roomType pricePerHour images capacity amenities admin isAvailable openingTime closingTime slotDuration rules"
      )
      .populate("student", "name email phone studentId department role");

    if (!booking) {
      res.status(404).json({ message: "Booking not found" });
      return;
    }

    if (!booking.room || !booking.student) {
      res.status(410).json({
        message: "This booking refers to a room or user that no longer exists",
      });
      return;
    }

    const student = booking.student as unknown as {
      _id: mongoose.Types.ObjectId;
    };
    const currentUserId = req.user!.userId;
    const isAdmin = req.user!.role === "admin";

    if (!isAdmin && student._id.toString() !== currentUserId) {
      res.status(404).json({ message: "Booking not found" });
      return;
    }

    res.json({ data: booking });
  } catch (error: unknown) {
    console.error("getBookingById error:", error);
    res.status(500).json({ message: "Failed to fetch booking" });
  }
};

function pagination(
  req: Request
): { pageNum: number; limitNum: number; skip: number } {
  const pageNum = Number(req.query.page) || 1;
  const limitNum = Number(req.query.limit) || 10;
  return { pageNum, limitNum, skip: (pageNum - 1) * limitNum };
}

export const getMyBookings = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const filter: Record<string, unknown> = {
      student: req.user!.userId,
    };
    if (req.query.status) filter.status = req.query.status;

    const { pageNum, limitNum, skip } = pagination(req);
    const [bookings, total] = await Promise.all([
      Booking.find(filter)
        .populate(
          "room",
          "title building floor roomNumber roomType pricePerHour images isAvailable openingTime closingTime slotDuration"
        )
        .populate("student", "name email phone studentId department role")
        .sort({ startTime: -1 })
        .skip(skip)
        .limit(limitNum),
      Booking.countDocuments(filter),
    ]);

    const totalPages = Math.ceil(total / limitNum);
    res.json({
      data: bookings,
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
    console.error("getMyBookings error:", error);
    res.status(500).json({ message: "Failed to fetch bookings" });
  }
};

export const getAdminBookings = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const filter: Record<string, unknown> = {};
    if (req.query.status) filter.status = req.query.status;

    const { pageNum, limitNum, skip } = pagination(req);
    const [bookings, total] = await Promise.all([
      Booking.find(filter)
        // BookingCard renders RoomVisual, so images must be included here.
        .populate(
          "room",
          "title building floor roomNumber roomType pricePerHour images isAvailable openingTime closingTime slotDuration"
        )
        .populate("student", "name email phone studentId department role")
        .sort({ startTime: -1 })
        .skip(skip)
        .limit(limitNum),
      Booking.countDocuments(filter),
    ]);

    const totalPages = Math.ceil(total / limitNum);
    res.json({
      data: bookings,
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
    console.error("getAdminBookings error:", error);
    res.status(500).json({ message: "Failed to fetch booking requests" });
  }
};

export const updateBookingStatus = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { status, cancellationReason } = req.body as {
      status: Extract<BookingStatus, "confirmed" | "cancelled">;
      cancellationReason?: string;
    };

    const booking = await Booking.findById(req.params.id).populate("room");
    if (!booking) {
      res.status(404).json({ message: "Booking not found" });
      return;
    }

    if (!booking.room) {
      res.status(410).json({ message: "The booked room no longer exists" });
      return;
    }

    const isAdmin = req.user!.role === "admin";
    const isStudent = booking.student.toString() === req.user!.userId;

    if (status === "confirmed" && !isAdmin) {
      res
        .status(403)
        .json({ message: "Only an administrator can confirm a booking" });
      return;
    }

    if (status === "cancelled" && !isAdmin && !isStudent) {
      res.status(403).json({ message: "You cannot cancel this booking" });
      return;
    }

    if (isStudent && !isAdmin && booking.status !== "pending") {
      res
        .status(400)
        .json({ message: "Students can only cancel pending bookings" });
      return;
    }

    if (["cancelled", "completed"].includes(booking.status)) {
      res.status(400).json({
        message: `A ${booking.status} booking cannot be changed`,
      });
      return;
    }

    if (booking.status === status) {
      res.status(400).json({ message: `Booking is already ${status}` });
      return;
    }

    if (status === "confirmed") {
      if (booking.status !== "pending") {
        res
          .status(400)
          .json({ message: "Only pending bookings can be confirmed" });
        return;
      }

      if (booking.startTime <= new Date()) {
        res.status(400).json({
          message: "A booking cannot be confirmed after its start time",
        });
        return;
      }
    }

    booking.status = status;
    booking.cancellationReason =
      status === "cancelled"
        ? cancellationReason?.trim() || "Cancelled by user"
        : undefined;
    await booking.save();

    const updated = await Booking.findById(booking._id)
      .populate(
        "room",
        "title building floor roomNumber roomType pricePerHour images admin isAvailable openingTime closingTime slotDuration"
      )
      .populate("student", "name email phone studentId department role");

    if (isAdmin && updated?.room && updated.student) {
      const student = updated.student as unknown as {
        name: string;
        email: string;
      };
      const populatedRoom = updated.room as unknown as IRoom;
      const mail = bookingStatusStudentEmail({
        studentName: student.name,
        roomTitle: populatedRoom.title,
        status,
        startTime: updated.startTime,
        endTime: updated.endTime,
      });

      void sendMail({ to: student.email, ...mail }).catch((error) =>
        console.error("status email failed:", error)
      );
    }

    res.json({ data: updated });
  } catch (error: unknown) {
    console.error("updateBookingStatus error:", error);
    res.status(500).json({
      message:
        error instanceof Error
          ? error.message
          : "Failed to update booking",
    });
  }
};

export const getRoomAvailability = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const date = String(req.query.date || "");
    const timezoneOffset = Number(req.query.timezoneOffset || 0);
    const utcMidnight = new Date(`${date}T00:00:00.000Z`);
    if (Number.isNaN(utcMidnight.getTime())) {
      res.status(400).json({ message: "A valid date is required" });
      return;
    }

    // JavaScript timezoneOffset is UTC - local time. Adding it to UTC
    // midnight gives the selected user's local midnight in UTC.
    const start = new Date(
      utcMidnight.getTime() + timezoneOffset * 60 * 1000
    );
    const end = new Date(start.getTime() + 24 * HOUR_MS);
    const bookings = await Booking.find({
      room: req.params.roomId,
      startTime: { $lt: end },
      endTime: { $gt: start },
      status: { $in: ["pending", "confirmed"] },
    }).select("startTime endTime status");

    res.json({ data: bookings });
  } catch (error: unknown) {
    console.error("getRoomAvailability error:", error);
    res.status(500).json({ message: "Failed to fetch room availability" });
  }
};
