import "dotenv/config";
import bcrypt from "bcrypt";
import mongoose from "mongoose";
import connectDB from "./config/database";
import User from "./models/User";

async function seedDemoUsers(): Promise<void> {
  await connectDB();

  await Promise.all([
    User.findOneAndUpdate(
      { email: "methebikashstudent@studyspace.test" },
      {
        name: "Methe Bikash Student",
        email: "methebikashstudent@studyspace.test",
        password: await bcrypt.hash("student123", 10),
        phone: "9800000002",
        role: "student",
        studentId: "methebikashstudent",
        department: "Computer Science",
        emailVerified: true,
      },
      { upsert: true, returnDocument: "after", setDefaultsOnInsert: true },
    ),
    User.findOneAndUpdate(
      { email: "methebikashadmin@studyspace.test" },
      {
        name: "Methe Bikash Admin",
        email: "methebikashadmin@studyspace.test",
        password: await bcrypt.hash("admin123", 10),
        phone: "9800000001",
        role: "admin",
        department: "Library Services",
        emailVerified: true,
      },
      { upsert: true, returnDocument: "after", setDefaultsOnInsert: true },
    ),
  ]);

  console.log("Demo users are ready");
  await mongoose.disconnect();
}

seedDemoUsers().catch(async (error: unknown) => {
  console.error("Failed to create demo users:", error);
  await mongoose.disconnect();
  process.exitCode = 1;
});
