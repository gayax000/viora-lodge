import { NextRequest, NextResponse } from "next/server";
import { getAllBookings } from "@/lib/storage";
import { getAllDaySettings } from "@/lib/calendarStorage";

function formatIcalDate(dateStr: string): string {
  return dateStr.replace(/-/g, "");
}

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ roomId: string }> }
) {
  const { roomId } = await context.params;
  const cleanRoomId = roomId.replace(".ics", "");

  const allBookings = await getAllBookings();
  const roomBookings = allBookings.filter(
    (b) => b.roomId === cleanRoomId && b.status !== "Cancelled"
  );

  const roomNames: Record<string, string> = {
    "1": "Quadruple Family Suite",
    "2": "Deluxe Triple Room with Balcony",
  };

  const roomName = roomNames[cleanRoomId] || `Room ${cleanRoomId}`;

  // 1. Guest Reservations
  const events = roomBookings.map((b) => {
    const dtStart = formatIcalDate(b.checkIn);
    const dtEnd = formatIcalDate(b.checkOut);
    return [
      "BEGIN:VEVENT",
      `UID:${b.id}@vioralodge.com`,
      `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").split(".")[0]}Z`,
      `DTSTART;VALUE=DATE:${dtStart}`,
      `DTEND;VALUE=DATE:${dtEnd}`,
      `SUMMARY:Reserved - ${roomName} (${b.source})`,
      `DESCRIPTION:Booking Reference: ${b.id}\\nGuest: ${b.guestName}`,
      "STATUS:CONFIRMED",
      "END:VEVENT",
    ].join("\r\n");
  });

  // 2. Manually Closed Dates by Hotel Manager
  const allDaySettings = await getAllDaySettings();
  const closedEvents = allDaySettings
    .filter((s) => s.roomId === cleanRoomId && s.isClosed)
    .map((s) => {
    const dtStart = formatIcalDate(s.date);
    const nextD = new Date(s.date);
    nextD.setDate(nextD.getDate() + 1);
    const dtEnd = formatIcalDate(nextD.toISOString().split("T")[0]);

    return [
      "BEGIN:VEVENT",
      `UID:blocked-${cleanRoomId}-${s.date}@vioralodge.com`,
      `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").split(".")[0]}Z`,
      `DTSTART;VALUE=DATE:${dtStart}`,
      `DTEND;VALUE=DATE:${dtEnd}`,
      `SUMMARY:Closed - ${roomName}`,
      `DESCRIPTION:${s.note || "Date blocked by Viora Lodge Manager"}`,
      "STATUS:CONFIRMED",
      "END:VEVENT",
    ].join("\r\n");
  });

  const icalContent = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Viora Lodge Nuwara Eliya//Channel Manager iCal Sync//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `X-WR-CALNAME:Viora Lodge - ${roomName}`,
    ...events,
    ...closedEvents,
    "END:VCALENDAR",
  ].join("\r\n");

  return new NextResponse(icalContent, {
    status: 200,
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="viora-room-${cleanRoomId}.ics"`,
      "Cache-Control": "no-cache, no-store, max-age=0, must-revalidate",
    },
  });
}
