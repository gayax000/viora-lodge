import { NextRequest, NextResponse } from "next/server";
import {
  getAllDaySettings,
  saveDaySetting,
  bulkUpdateDaySettings,
} from "@/lib/calendarStorage";
import { getAllBookings } from "@/lib/storage";

export async function GET(request: NextRequest) {
  try {
    const settings = await getAllDaySettings();
    const allBookings = await getAllBookings();
    const bookings = allBookings.filter((b) => b.status !== "Cancelled");

    const rooms = [
      { id: "1", name: "Quadruple Family Suite", basePrice: 16000 },
      { id: "2", name: "Deluxe Triple Room with Balcony", basePrice: 12000 },
    ];

    return NextResponse.json({
      success: true,
      settings,
      bookings,
      rooms,
    });
  } catch (err) {
    console.error("Failed to load calendar settings:", err);
    return NextResponse.json(
      { success: false, error: "Internal Server Error" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    if (body.bulk) {
      const { roomId, startDate, endDate, isClosed, customPrice, minStay, note } = body;

      if (!roomId || !startDate || !endDate) {
        return NextResponse.json(
          { success: false, error: "Missing required bulk parameters" },
          { status: 400 }
        );
      }

      await bulkUpdateDaySettings(roomId, startDate, endDate, {
        isClosed: isClosed !== undefined ? Boolean(isClosed) : undefined,
        customPrice: customPrice !== undefined && customPrice !== "" ? Number(customPrice) : undefined,
        minStay: minStay !== undefined && minStay !== "" ? Number(minStay) : undefined,
        note,
      });

      return NextResponse.json({
        success: true,
        message: "Bulk calendar settings updated successfully",
      });
    }

    // Single Day update
    const { roomId, date, isClosed, customPrice, minStay, note } = body;

    if (!roomId || !date) {
      return NextResponse.json(
        { success: false, error: "roomId and date are required" },
        { status: 400 }
      );
    }

    const saved = await saveDaySetting({
      roomId: String(roomId),
      date: String(date),
      isClosed: Boolean(isClosed),
      customPrice: customPrice !== undefined && customPrice !== "" ? Number(customPrice) : undefined,
      minStay: minStay !== undefined && minStay !== "" ? Number(minStay) : 1,
      note,
    });

    return NextResponse.json({
      success: true,
      setting: saved,
      message: "Day settings updated successfully",
    });
  } catch (err) {
    console.error("Failed to update calendar settings:", err);
    return NextResponse.json(
      { success: false, error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
