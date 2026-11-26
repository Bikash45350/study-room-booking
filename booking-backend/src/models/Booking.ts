import mongoose, { Schema, Document } from "mongoose";

export type BookingStatus = "pending" | "confirmed" | "cancelled" | "completed";
export type PaymentMethod = "cod" | "esewa";
export type PaymentStatus = "pending" | "paid" | "failed";

export interface IBooking extends Document {
  room: mongoose.Types.ObjectId;
  student: mongoose.Types.ObjectId;
  startTime: Date;
  endTime: Date;
  attendees: number;
  purpose: string;
  totalPrice: number;
  status: BookingStatus;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  transactionId?: string;
  cancellationReason?: string;
  createdAt: Date;
  updatedAt: Date;
}

const bookingSchema = new Schema<IBooking>(
  {
    room: {
      type: Schema.Types.ObjectId,
      ref: "Room",
      required: [true, "Room is required"],
    },
    student: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Student is required"],
    },
    startTime: {
      type: Date,
      required: [true, "Start time is required"],
    },
    endTime: {
      type: Date,
      required: [true, "End time is required"],
    },
    attendees: {
      type: Number,
      required: true,
      min: [1, "At least one attendee is required"],
    },
    purpose: {
      type: String,
      required: true,
      trim: true,
      minlength: [3, "Purpose must be at least 3 characters"],
      maxlength: [300, "Purpose must be under 300 characters"],
    },
    totalPrice: {
      type: Number,
      required: true,
      min: [0, "Total price cannot be negative"],
    },
    status: {
      type: String,
      enum: ["pending", "confirmed", "cancelled", "completed"],
      default: "pending",
    },
    paymentMethod: {
      type: String,
      enum: ["cod", "esewa"],
      required: [true, "Payment method is required"],
      default: "cod",
    },
    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "failed"],
      default: "pending",
    },
    transactionId: {
      type: String,
      default: undefined,
      index: true,
    },
    cancellationReason: {
      type: String,
      maxlength: [500, "Reason cannot exceed 500 characters"],
      default: undefined,
    },
  },
  { timestamps: true }
);

bookingSchema.index({ room: 1, startTime: 1, endTime: 1, status: 1 });
bookingSchema.index({ student: 1, createdAt: -1 });

const Booking = mongoose.model<IBooking>("Booking", bookingSchema);
export default Booking;
