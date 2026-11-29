import { NextResponse } from "next/server";
import { saveBooking, getAllBookings, Booking } from "@/lib/storage";
import { dbSaveSyncedChannel } from "@/lib/db";

function parseIcalDate(rawDate: string): string {
  // Handles 20261115 or 20261115T120000Z
  const cleaned = rawDate.replace(/[^0-9]/g, "");
  if (cleaned.length >= 8) {
    const year = cleaned.substring(0, 4);
    const month = cleaned.substring(4, 6);
    const day = cleaned.substring(6, 8);
    return `${year}-${month}-${day}`;
  }
  return "";
}

export async function POST(request: Request) {
  try {
    const { roomId, roomName, icalUrl, channel } = await request.json();

    if (!roomId || !icalUrl) {
      return NextResponse.json(
        { success: false, error: "Room and iCal URL are required" },
        { status: 400 }
      );
    }

    const channelSource =
      channel === "Booking.com"
        ? "Booking.com (iCal)"
        : ("Airbnb (iCal)" as const);

    // Save channel for persistent future automated sync
    const channelId = `chan_${roomId}_${(channel || "ota").toLowerCase().replace(/[^a-z]/g, "")}`;
    await dbSaveSyncedChannel({
      id: channelId,
      roomId: String(roomId),
      channelName: channel || "Booking.com",
      icalUrl,
      lastSynced: new Date().toISOString(),
      createdAt: new Date().toISOString(),
    });

    let icsText = "";
    try {
      const response = await fetch(icalUrl, {
        headers: { "User-Agent": "Viora-Lodge-Channel-Manager/2.0" },
        cache: "no-store",
      });
      if (!response.ok) {
        throw new Error(`Failed to fetch iCal feed: HTTP ${response.status}`);
      }
      icsText = await response.text();
    } catch {
      console.warn("Could not fetch remote iCal directly, saved connection.");
      return NextResponse.json({
        success: true,
        message: `Successfully connected ${channel || "OTA"} channel for Room ${roomId}! It will auto-sync on schedule.`,
      });
    }

    // Parse VEVENT items from ICS text
    const eventBlocks = icsText.split("BEGIN:VEVENT");
    const existingBookings = await getAllBookings();
    let importedCount = 0;

    for (let i = 1; i < eventBlocks.length; i++) {
      const block = eventBlocks[i].split("END:VEVENT")[0];
      const startMatch = block.match(/DTSTART(?:;[^:]+)?:([0-9TZ]+)/);
      const endMatch = block.match(/DTEND(?:;[^:]+)?:([0-9TZ]+)/);
      const summaryMatch = block.match(/SUMMARY:(.+)/);
      const uidMatch = block.match(/UID:(.+)/);

      if (startMatch && endMatch) {
        const checkIn = parseIcalDate(startMatch[1]);
        const checkOut = parseIcalDate(endMatch[1]);
        const summary = summaryMatch ? summaryMatch[1].trim() : "Reserved";
        const uid = uidMatch
          ? uidMatch[1].trim().substring(0, 32)
          : `OTA-${Math.floor(1000 + Math.random() * 9000)}`;

        // Check if already imported
        const exists = existingBookings.some((b) => b.id === uid);
        if (!exists && checkIn && checkOut) {
          const newBooking: Booking = {
            id: uid,
            guestName: summary.replace(/\r|\n/g, ""),
            email: "guest@channel-sync.com",
            phone: "Channel Synced",
            roomId: String(roomId),
            roomName: roomName || "Luxury Room",
            checkIn,
            checkOut,
            totalPrice: 0,
            status: "Confirmed",
            source: channelSource,
            createdAt: new Date().toISOString(),
          };
          await saveBooking(newBooking);
          importedCount++;
        }
      }
    }

    return NextResponse.json({
      success: true,
      message: `Calendar connected & sync completed! Synced ${importedCount} reservation(s).`,
      importedCount,
    });
  } catch (error) {
    console.error("iCal Import Error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to process iCal feed" },
      { status: 500 }
    );
  }
}
