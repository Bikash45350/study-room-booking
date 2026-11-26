import "dotenv/config";
import bcrypt from "bcrypt";
import connectDB from "./config/database";
import User from "./models/User";
import Room from "./models/Room";
import Booking from "./models/Booking";

async function seed(): Promise<void> {
  await connectDB();

  // Start with a clean database, but do not add any demo study rooms.
  // Rooms should appear only after an administrator creates them.
  await Promise.all([
    Booking.deleteMany({}),
    Room.deleteMany({}),
    User.deleteMany({}),
  ]);

  await User.create([
    {
      name: "Campus Administrator",
      email: "admin@studyspace.test",
      password: await bcrypt.hash("admin123", 10),
      phone: "9800000001",
      role: "admin",
      department: "Library Services",
      emailVerified: true,
    },
    {
      name: "Demo Student",
      email: "student@studyspace.test",
      password: await bcrypt.hash("student123", 10),
      phone: "9800000002",
      role: "student",
      studentId: "STU-2026-001",
      department: "Computer Science",
      emailVerified: true,
    },
  ]);

  console.log("Seed complete");
  console.log("No demo rooms were created. Add rooms from the admin portal.");
  console.log("Admin: admin@studyspace.test / admin123");
  console.log("Student: student@studyspace.test / student123");
  process.exit(0);
}

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
