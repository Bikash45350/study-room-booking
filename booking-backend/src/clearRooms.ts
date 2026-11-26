import "dotenv/config";
import fs from "fs";
import mongoose from "mongoose";
import connectDB from "./config/database";
import { paths } from "./config/paths";
import Booking from "./models/Booking";
import Room from "./models/Room";

function clearRoomImages(): number {
  if (!fs.existsSync(paths.roomImages)) return 0;

  let deleted = 0;
  for (const filename of fs.readdirSync(paths.roomImages)) {
    const filePath = `${paths.roomImages}/${filename}`;
    if (fs.statSync(filePath).isFile()) {
      fs.unlinkSync(filePath);
      deleted += 1;
    }
  }
  return deleted;
}

async function clearRooms(): Promise<void> {
  await connectDB();

  // Bookings reference rooms, so remove bookings before removing rooms.
  const bookingResult = await Booking.deleteMany({});
  const roomResult = await Room.deleteMany({});
  const deletedImages = clearRoomImages();

  console.log(`Removed ${roomResult.deletedCount} room(s)`);
  console.log(`Removed ${bookingResult.deletedCount} booking(s)`);
  console.log(`Removed ${deletedImages} uploaded room image(s)`);
  console.log("The room browser is now empty until an administrator adds a room.");

  await mongoose.connection.close();
}

clearRooms().catch(async (error) => {
  console.error("Failed to clear rooms:", error);
  await mongoose.connection.close().catch(() => undefined);
  process.exit(1);
});
