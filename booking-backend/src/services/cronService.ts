import cron from "node-cron";
import Booking from "../models/Booking";

const CRON_EXPRESSION = process.env.BOOKING_STATUS_CRON || "*/5 * * * *";

async function refreshBookingStatuses(): Promise<void> {
  const now = new Date();
  const [completed, cancelled] = await Promise.all([
    Booking.updateMany(
      { status: "confirmed", endTime: { $lte: now } },
      { $set: { status: "completed" } }
    ),
    Booking.updateMany(
      { status: "pending", startTime: { $lte: now } },
      { $set: { status: "cancelled", cancellationReason: "The request was not confirmed before its start time" } }
    ),
  ]);
  if (completed.modifiedCount || cancelled.modifiedCount) {
    console.log(`[cron] completed ${completed.modifiedCount}, expired ${cancelled.modifiedCount}`);
  }
}

export function startCronJobs(): void {
  cron.schedule(CRON_EXPRESSION, () => {
    refreshBookingStatuses().catch((error) => console.error("[cron] booking status refresh failed:", error));
  });
  console.log(`[cron] booking status refresh scheduled (${CRON_EXPRESSION})`);
}
