import { connection } from "next/server";

import { AdminCalendarBoard } from "@/components/booking/admin-calendar-board";
import { getAdminCalendarBookings } from "@/lib/booking/store";

export default async function AdminCalendarPage() {
  await connection();

  const bookings = getAdminCalendarBookings(new Date().toISOString()).map((booking) => ({
    id: booking.id,
    publicToken: booking.publicToken,
    customerName: booking.customerName,
    customerEmail: booking.customerEmail,
    startTs: String(booking.startTs),
    endTs: String(booking.endTs),
    status: booking.status,
  }));

  return <AdminCalendarBoard bookings={bookings} />;
}
