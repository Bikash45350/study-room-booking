import mongoose, { Schema, Document, Types } from "mongoose";

export type RoomType = "individual" | "group" | "computer-lab" | "presentation";

export interface IRoom extends Document {
  title: string;
  description: string;
  building: string;
  floor: string;
  roomNumber: string;
  roomType: RoomType;
  pricePerHour: number;
  amenities: string[];
  images: string[];
  admin: Types.ObjectId;
  isAvailable: boolean;
  capacity: number;
  openingTime: string;
  closingTime: string;
  slotDuration: number;
  rules: string[];
  createdAt: Date;
  updatedAt: Date;
}

const roomSchema = new Schema<IRoom>(
  {
    title: {
      type: String,
      required: [true, "Room title is required"],
      trim: true,
      minlength: [3, "Title must be at least 3 characters"],
      maxlength: [100, "Title must be under 100 characters"],
    },
    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
      minlength: [10, "Description must be at least 10 characters"],
      maxlength: [1500, "Description must be under 1500 characters"],
    },
    building: { type: String, required: true, trim: true },
    floor: { type: String, required: true, trim: true },
    roomNumber: { type: String, required: true, trim: true },
    roomType: {
      type: String,
      enum: ["individual", "group", "computer-lab", "presentation"],
      required: true,
    },
    pricePerHour: {
      type: Number,
      required: true,
      min: [0, "Hourly rate cannot be negative"],
      default: 0,
    },
    amenities: { type: [String], default: [] },
    images: { type: [String], default: [] },
    admin: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Room must have an administrator"],
    },
    isAvailable: { type: Boolean, default: true },
    capacity: {
      type: Number,
      required: true,
      min: [1, "Capacity must be at least 1"],
      max: [100, "Capacity cannot exceed 100"],
    },
    openingTime: { type: String, required: true, default: "08:00" },
    closingTime: { type: String, required: true, default: "22:00" },
    slotDuration: {
      type: Number,
      enum: [30, 60, 90, 120],
      default: 60,
    },
    rules: { type: [String], default: [] },
  },
  { timestamps: true }
);

roomSchema.index({ building: 1, roomNumber: 1 }, { unique: true });
roomSchema.index({ title: "text", description: "text", building: "text" });

const Room = mongoose.model<IRoom>("Room", roomSchema);
export default Room;
