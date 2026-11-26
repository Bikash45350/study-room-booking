import {
  Request,
  Response,
} from "express"

import mongoose from "mongoose"

import Booking, {
  BookingStatus,
  IBooking,
  PaymentMethod,
} from "../models/Booking"

import Room, {
  IRoom,
} from "../models/Room"

import User from "../models/User"

import {
  sendMail,
  newBookingAdminEmail,
  bookingStatusStudentEmail,
} from "../services/mailService"

const HOUR_MS = 60 * 60 * 1000;
const MAX_BOOKING_HOURS = 6;

export const createBooking = async (req: Request, res: Response): Promise<void> => {
  try {
    const { room: roomId, startTime, endTime, attendees, purpose, paymentMethod } = req.body as {
      room: string;
      startTime: Date;
      endTime: Date;
      attendees: number;
      purpose: string;
      paymentMethod: PaymentMethod;
    };

    const startDate = new Date(startTime);
    const endDate = new Date(endTime);
    if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) {
      res.status(400).json({ message: "Start and end times must be valid dates" });
      return;
    }

    const now = new Date();
    if (startDate <= now) {
      res.status(400).json({ message: "Start time must be in the future" });
      return;
    }
    if (endDate <= startDate) {
      res.status(400).json({ message: "End time must be after start time" });
      return;
    }

    const durationHours = (endDate.getTime() - startDate.getTime()) / HOUR_MS;
    if (durationHours > MAX_BOOKING_HOURS) {
      res.status(400).json({ message: `A booking cannot exceed ${MAX_BOOKING_HOURS} hours` });
      return;
    }

    const room = await Room.findById(roomId);
    if (!room) {
      res.status(404).json({ message: "Study room not found" });
      return;
    }
    if (!room.isAvailable) {
      res.status(400).json({ message: "This study room is currently unavailable" });
      return;
    }
    if (attendees > room.capacity) {
      res.status(400).json({ message: `This room supports up to ${room.capacity} attendees` });
      return;
    }

    const roomConflict = await Booking.findOne({
      room: roomId,
      startTime: { $lt: endDate },
      endTime: { $gt: startDate },
      status: { $in: ["pending", "confirmed"] },
    });
    if (roomConflict) {
      res.status(409).json({ message: "This room is already reserved for the selected time" });
      return;
    }

    const studentConflict = await Booking.findOne({
      student: req.user!.userId,
      startTime: { $lt: endDate },
      endTime: { $gt: startDate },
      status: { $in: ["pending", "confirmed"] },
    });
    if (studentConflict) {
      res.status(409).json({ message: "You already have another booking during this time" });
      return;
    }

    const totalPrice = Math.round(durationHours * room.pricePerHour * 100) / 100;
    const booking = await Booking.create({
      room: roomId,
      student: req.user!.userId,
      startTime: startDate,
      endTime: endDate,
      attendees,
      purpose,
      totalPrice,
      status: "pending",
      paymentMethod: totalPrice === 0 ? "cod" : paymentMethod,
      paymentStatus: totalPrice === 0 ? "paid" : "pending",
    });

    const populated = await Booking.findById(booking._id)
      .populate("room", "title building floor roomNumber roomType pricePerHour images admin")
      .populate("student", "name email studentId department");

    void notifyAdmin(populated).catch((error) => console.error("booking email failed:", error));
    res.status(201).json({ data: populated });
  } catch (error: unknown) {
    console.error("createBooking error:", error);
    res.status(500).json({ message: "Failed to create booking" });
  }
};

async function notifyAdmin(booking: IBooking | null): Promise<void> {
  if (!booking) return;
  const room = booking.room as unknown as IRoom;
  const admin = await User.findById(room.admin);
  const student = booking.student as unknown as { name: string; email: string };
  if (!admin || !student) return;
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

export const getBookingById = async (req: Request, res: Response): Promise<void> => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate("room", "title description building floor roomNumber roomType pricePerHour images capacity amenities admin")
      .populate("student", "name email phone studentId department");
    if (!booking) {
      res.status(404).json({ message: "Booking not found" });
      return;
    }
    const room = booking.room as unknown as IRoom;
    const student = booking.student as unknown as { _id: mongoose.Types.ObjectId };
    const currentUserId = req.user!.userId;
    if (room.admin.toString() !== currentUserId && student._id.toString() !== currentUserId) {
      res.status(404).json({ message: "Booking not found" });
      return;
    }
    res.json({ data: booking });
  } catch {
    res.status(500).json({ message: "Failed to fetch booking" });
  }
};

function pagination(req: Request): { pageNum: number; limitNum: number; skip: number } {
  const pageNum = Number(req.query.page) || 1;
  const limitNum = Number(req.query.limit) || 10;
  return { pageNum, limitNum, skip: (pageNum - 1) * limitNum };
}

export const getMyBookings = async (req: Request, res: Response): Promise<void> => {
  try {
    const filter: Record<string, unknown> = { student: req.user!.userId };
    if (req.query.status) filter.status = req.query.status;
    const { pageNum, limitNum, skip } = pagination(req);
    const [bookings, total] = await Promise.all([
      Booking.find(filter)
        .populate("room", "title building floor roomNumber roomType pricePerHour images")
        .sort({ startTime: -1 })
        .skip(skip)
        .limit(limitNum),
      Booking.countDocuments(filter),
    ]);
    const totalPages = Math.ceil(total / limitNum);
    res.json({ data: bookings, meta: { page: pageNum, limit: limitNum, total, totalPages, hasNextPage: pageNum < totalPages, hasPrevPage: pageNum > 1 } });
  } catch {
    res.status(500).json({ message: "Failed to fetch bookings" });
  }
};

export const getAdminBookings = async (req: Request, res: Response): Promise<void> => {
  try {
    const adminRooms = await Room.find({ admin: req.user!.userId }).select("_id");
    const filter: Record<string, unknown> = { room: { $in: adminRooms.map((room) => room._id) } };
    if (req.query.status) filter.status = req.query.status;
    const { pageNum, limitNum, skip } = pagination(req);
    const [bookings, total] = await Promise.all([
      Booking.find(filter)
        .populate("room", "title building floor roomNumber roomType pricePerHour images isAvailable")
        .populate("student", "name email studentId department")
        .sort({ startTime: -1 })
        .skip(skip)
        .limit(limitNum),
      Booking.countDocuments(filter),
    ]);
    const totalPages = Math.ceil(total / limitNum);
    res.json({ data: bookings, meta: { page: pageNum, limit: limitNum, total, totalPages, hasNextPage: pageNum < totalPages, hasPrevPage: pageNum > 1 } });
  } catch {
    res.status(500).json({ message: "Failed to fetch booking requests" });
  }
};

export const updateBookingStatus = async (req: Request, res: Response): Promise<void> => {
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
    const room = booking.room as unknown as IRoom;
    const isAdmin = room.admin.toString() === req.user!.userId;
    const isStudent = booking.student.toString() === req.user!.userId;

    if (status === "confirmed" && !isAdmin) {
      res.status(403).json({ message: "Only the room administrator can confirm a booking" });
      return;
    }
    if (
      status === "confirmed" &&
      booking.paymentMethod === "esewa" &&
      booking.totalPrice > 0 &&
      booking.paymentStatus !== "paid"
    ) {
      res.status(400).json({
        message: "Wait until the student completes the eSewa payment before confirming",
      });
      return;
    }
    if (status === "cancelled" && !isAdmin && !isStudent) {
      res.status(403).json({ message: "You cannot cancel this booking" });
      return;
    }
    if (isStudent && !isAdmin && booking.status !== "pending") {
      res.status(400).json({ message: "Students can only cancel pending bookings" });
      return;
    }
    if (
      status === "cancelled" &&
      isStudent &&
      !isAdmin &&
      booking.paymentMethod === "esewa" &&
      booking.paymentStatus === "paid"
    ) {
      res.status(400).json({
        message: "Contact the administrator to cancel a paid eSewa booking",
      });
      return;
    }
    if (["cancelled", "completed"].includes(booking.status)) {
      res.status(400).json({ message: `A ${booking.status} booking cannot be changed` });
      return;
    }
    if (booking.status === status) {
      res.status(400).json({ message: `Booking is already ${status}` });
      return;
    }

    booking.status = status;
    booking.cancellationReason = status === "cancelled" ? cancellationReason || "Cancelled by user" : undefined;
    await booking.save();

    const updated = await Booking.findById(booking._id)
      .populate("room", "title building floor roomNumber roomType images admin")
      .populate("student", "name email studentId department");

    if (isAdmin && updated) {
      const student = updated.student as unknown as { name: string; email: string };
      const populatedRoom = updated.room as unknown as IRoom;
      const mail = bookingStatusStudentEmail({
        studentName: student.name,
        roomTitle: populatedRoom.title,
        status,
        startTime: updated.startTime,
        endTime: updated.endTime,
      });
      void sendMail({ to: student.email, ...mail }).catch((error) => console.error("status email failed:", error));
    }

    res.json({ data: updated });
  } catch (error: unknown) {
    console.error("updateBookingStatus error:", error);
    res.status(500).json({ message: "Failed to update booking" });
  }
};

export const markBookingPaid = async (req: Request, res: Response): Promise<void> => {
  try {
    const booking = await Booking.findById(req.params.id).populate("room");
    if (!booking) {
      res.status(404).json({ message: "Booking not found" });
      return;
    }

    const room = booking.room as unknown as IRoom;
    if (room.admin.toString() !== req.user!.userId) {
      res.status(403).json({ message: "Only the room administrator can mark payment as received" });
      return;
    }
    if ((booking.paymentMethod || "cod") !== "cod") {
      res.status(400).json({ message: "Only pay-at-desk bookings can be marked as paid manually" });
      return;
    }
    if (booking.paymentStatus === "paid") {
      res.status(400).json({ message: "This booking is already marked as paid" });
      return;
    }
    if (!["confirmed", "completed"].includes(booking.status)) {
      res.status(400).json({ message: "Confirm the booking before marking the desk payment as received" });
      return;
    }

    booking.paymentStatus = "paid";
    await booking.save();

    const updated = await Booking.findById(booking._id)
      .populate("room", "title building floor roomNumber roomType pricePerHour images admin")
      .populate("student", "name email phone studentId department");

    res.json({ data: updated });
  } catch (error: unknown) {
    console.error("markBookingPaid error:", error);
    res.status(500).json({ message: "Failed to mark payment as received" });
  }
};

export const getRoomAvailability = async (req: Request, res: Response): Promise<void> => {
  try {
    const date = String(req.query.date || "");
    const start = new Date(`${date}T00:00:00.000Z`);
    if (Number.isNaN(start.getTime())) {
      res.status(400).json({ message: "A valid date is required" });
      return;
    }
    const end = new Date(start.getTime() + 24 * HOUR_MS);
    const bookings = await Booking.find({
      room: req.params.roomId,
      startTime: { $lt: end },
      endTime: { $gt: start },
      status: { $in: ["pending", "confirmed"] },
    }).select("startTime endTime status");
    res.json({ data: bookings });
  } catch {
    res.status(500).json({ message: "Failed to fetch room availability" });
  }
};
