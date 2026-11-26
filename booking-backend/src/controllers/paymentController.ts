import { Request, Response } from "express"

import {
  buildPayload,
  esewaFormActionUrl,
  verifyPayment,
} from "../services/esewaService"

import Booking, { IBooking } from "../models/Booking"
import User from "../models/User"
import { IRoom } from "../models/Room"

import {
  bookingPaymentReceivedAdminEmail,
  bookingPaymentReceivedStudentEmail,
  sendMail,
} from "../services/mailService"
// Minimal local implementations to avoid missing-module build errors.
// If a proper esewaService exists, replace these with the real implementations.


export const initiateEsewaPayment = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { bookingId } = req.body as { bookingId: string };
    const booking = await Booking.findById(bookingId);

    if (!booking || booking.student.toString() !== req.user!.userId) {
      res.status(404).json({ message: "Booking not found" });
      return;
    }
    if (booking.status === "cancelled" || booking.status === "completed") {
      res.status(400).json({ message: `A ${booking.status} booking cannot be paid` });
      return;
    }
    if (booking.paymentMethod !== "esewa") {
      res.status(400).json({ message: "This booking does not use eSewa" });
      return;
    }
    if (booking.totalPrice <= 0) {
      res.status(400).json({ message: "Free bookings do not require payment" });
      return;
    }
    if (booking.paymentStatus === "paid") {
      res.status(400).json({ message: "This booking is already paid" });
      return;
    }

    const transactionId = `ESW-${booking._id}-${Date.now()}`;
    booking.transactionId = transactionId;
    booking.paymentStatus = "pending";
    await booking.save();

    const serverBase = process.env.SERVER_BASE_URL || "http://localhost:4002";
    const payload = buildPayload(
      booking.totalPrice,
      transactionId,
      `${serverBase}/api/payments/esewa/callback/success`,
      `${serverBase}/api/payments/esewa/callback/failure`
    );

    res.json({ data: { paymentUrl: esewaFormActionUrl(), payload }, });
  } catch (error: unknown) {
    console.error("initiateEsewaPayment error:", error);
    res.status(500).json({ message: "Failed to initiate eSewa payment" });
  }
};

export const esewaSuccessCallback = async (
  req: Request,
  res: Response
): Promise<void> => {
  const clientBase = process.env.CLIENT_URL || "http://localhost:3002";

  try {
    const dataParam = req.query.data as string | undefined;
    if (!dataParam) {
      res.redirect(`${clientBase}/bookings?payment=failed`);
      return;
    }

    const decoded = JSON.parse(
      Buffer.from(dataParam, "base64").toString("utf8")
    ) as {
      transaction_uuid?: string;
      total_amount?: string;
    };

    const transactionId = decoded.transaction_uuid;
    const totalAmount = Number(decoded.total_amount);

    if (!transactionId || Number.isNaN(totalAmount)) {
      res.redirect(`${clientBase}/bookings?payment=failed`);
      return;
    }

    const booking = await Booking.findOne({ transactionId })
      .populate("room", "title building roomNumber admin")
      .populate("student", "name email");

    if (!booking) {
      res.redirect(`${clientBase}/bookings?payment=failed`);
      return;
    }

    const amountMatches = Math.abs(booking.totalPrice - totalAmount) < 0.001;
    const verified =
      amountMatches && (await verifyPayment(transactionId, booking.totalPrice));

    booking.paymentStatus = verified ? "paid" : "failed";
    await booking.save();

    // StudySpace keeps the booking pending after payment. The administrator
    // still reviews and confirms the room request from the Admin Portal.
    if (verified) {
      void notifyPaymentReceived(booking).catch((error) => {
        console.error("Payment notification email failed:", error);
      });
    }

    res.redirect(
      `${clientBase}/bookings/${booking._id}?payment=${verified ? "success" : "failed"
      }`
    );
  } catch (error: unknown) {
    console.error("esewaSuccessCallback error:", error);
    res.redirect(`${clientBase}/bookings?payment=failed`);
  }
};

export const esewaFailureCallback = async (
  req: Request,
  res: Response
): Promise<void> => {
  const clientBase = process.env.CLIENT_URL || "http://localhost:3002";

  try {
    const transactionId =
      (req.query.transaction_uuid as string | undefined) || undefined;

    if (transactionId) {
      const booking = await Booking.findOne({ transactionId });
      if (booking && booking.paymentStatus !== "paid") {
        booking.paymentStatus = "failed";
        await booking.save();
        res.redirect(`${clientBase}/bookings/${booking._id}?payment=failed`);
        return;
      }
    }

    res.redirect(`${clientBase}/bookings?payment=failed`);
  } catch (error: unknown) {
    console.error("esewaFailureCallback error:", error);
    res.redirect(`${clientBase}/bookings?payment=failed`);
  }
};

async function notifyPaymentReceived(populated: IBooking): Promise<void> {
  const room = populated.room as unknown as IRoom;
  const student = populated.student as unknown as {
    name: string;
    email: string;
  };
  const admin = await User.findById(room.admin);

  const studentMail = bookingPaymentReceivedStudentEmail({
    studentName: student.name,
    roomTitle: room.title,
    startTime: populated.startTime,
    endTime: populated.endTime,
    totalPrice: populated.totalPrice,
    transactionId: populated.transactionId || "-",
  });
  await sendMail({ to: student.email, ...studentMail });

  if (admin) {
    const adminMail = bookingPaymentReceivedAdminEmail({
      adminName: admin.name,
      studentName: student.name,
      roomTitle: room.title,
      totalPrice: populated.totalPrice,
      transactionId: populated.transactionId || "-",
    });
    await sendMail({ to: admin.email, ...adminMail });
  }
}
