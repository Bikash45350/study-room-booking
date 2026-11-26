import { Request, Response } from "express";
import mongoose from "mongoose";
import Booking from "../models/Booking";
import Room from "../models/Room";

const HOUR_MS = 60 * 60 * 1000;

export const getAdminStats = async (req: Request, res: Response): Promise<void> => {
  try {
    const adminId = new mongoose.Types.ObjectId(req.user!.userId);
    const adminRooms = await Room.find({ admin: adminId }).select("_id isAvailable");
    const roomIds = adminRooms.map((room) => room._id);
    const [stats] = await Booking.aggregate([
      { $match: { room: { $in: roomIds } } },
      {
        $group: {
          _id: null,
          totalBookings: { $sum: 1 },
          pendingBookings: { $sum: { $cond: [{ $eq: ["$status", "pending"] }, 1, 0] } },
          confirmedBookings: { $sum: { $cond: [{ $eq: ["$status", "confirmed"] }, 1, 0] } },
          completedBookings: { $sum: { $cond: [{ $eq: ["$status", "completed"] }, 1, 0] } },
          totalRevenue: { $sum: { $cond: [{ $eq: ["$paymentStatus", "paid"] }, "$totalPrice", 0] } },
          totalMinutes: { $sum: { $cond: [{ $in: ["$status", ["confirmed", "completed"]] }, { $divide: [{ $subtract: ["$endTime", "$startTime"] }, 60000] }, 0] } },
          students: { $addToSet: "$student" },
        },
      },
    ]);

    res.json({
      data: {
        totalRooms: adminRooms.length,
        availableRooms: adminRooms.filter((room) => room.isAvailable).length,
        totalBookings: stats?.totalBookings ?? 0,
        pendingBookings: stats?.pendingBookings ?? 0,
        confirmedBookings: stats?.confirmedBookings ?? 0,
        completedBookings: stats?.completedBookings ?? 0,
        totalRevenue: stats?.totalRevenue ?? 0,
        totalHours: Math.round(((stats?.totalMinutes ?? 0) / 60) * 10) / 10,
        activeStudents: stats?.students?.length ?? 0,
      },
    });
  } catch {
    res.status(500).json({ message: "Failed to load admin statistics" });
  }
};

export const getAdminRecentBookings = async (req: Request, res: Response): Promise<void> => {
  try {
    const rooms = await Room.find({ admin: req.user!.userId }).select("_id");
    const bookings = await Booking.find({ room: { $in: rooms.map((room) => room._id) } })
      .populate("student", "name email studentId")
      .populate("room", "title building roomNumber")
      .sort({ createdAt: -1 })
      .limit(8);
    res.json({ data: bookings });
  } catch {
    res.status(500).json({ message: "Failed to load recent bookings" });
  }
};

export const getStudentStats = async (req: Request, res: Response): Promise<void> => {
  try {
    const studentId = new mongoose.Types.ObjectId(req.user!.userId);
    const now = new Date();
    const [stats] = await Booking.aggregate([
      { $match: { student: studentId } },
      {
        $group: {
          _id: null,
          totalBookings: { $sum: 1 },
          pendingBookings: { $sum: { $cond: [{ $eq: ["$status", "pending"] }, 1, 0] } },
          confirmedBookings: { $sum: { $cond: [{ $eq: ["$status", "confirmed"] }, 1, 0] } },
          upcomingBookings: { $sum: { $cond: [{ $and: [{ $gte: ["$startTime", now] }, { $in: ["$status", ["pending", "confirmed"]] }] }, 1, 0] } },
          bookedMilliseconds: { $sum: { $cond: [{ $in: ["$status", ["confirmed", "completed"]] }, { $subtract: ["$endTime", "$startTime"] }, 0] } },
          totalSpent: { $sum: { $cond: [{ $eq: ["$paymentStatus", "paid"] }, "$totalPrice", 0] } },
        },
      },
    ]);
    res.json({
      data: {
        totalBookings: stats?.totalBookings ?? 0,
        pendingBookings: stats?.pendingBookings ?? 0,
        confirmedBookings: stats?.confirmedBookings ?? 0,
        upcomingBookings: stats?.upcomingBookings ?? 0,
        hoursBooked: Math.round(((stats?.bookedMilliseconds ?? 0) / HOUR_MS) * 10) / 10,
        totalSpent: stats?.totalSpent ?? 0,
      },
    });
  } catch {
    res.status(500).json({ message: "Failed to load student statistics" });
  }
};
