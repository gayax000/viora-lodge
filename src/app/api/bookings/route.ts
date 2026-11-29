import { NextResponse } from "next/server";
import { getAllBookings, saveBooking, updateBookingStatus, Booking } from "@/lib/storage";
import { getAllDaySettings } from "@/lib/calendarStorage";

// GET /api/bookings - Get all bookings
export async function GET() {
  const bookings = await getAllBookings();
  return NextResponse.json({ success: true, bookings });
}

// POST /api/bookings - Create a new booking
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { guestName, email, phone, roomId, roomName, checkIn, checkOut, totalPrice } = body;

    if (!guestName || !email || !phone || !checkIn || !checkOut || !roomId) {
      return NextResponse.json(
        { success: false, error: "Missing required booking details" },
        { status: 400 }
      );
    }

    // 1. Verify that dates are not already booked
    const allBookings = await getAllBookings();
    const isAlreadyBooked = allBookings.some(
      (b) =>
        b.roomId === String(roomId) &&
        b.status !== "Cancelled" &&
        !(checkOut <= b.checkIn || checkIn >= b.checkOut)
    );

    if (isAlreadyBooked) {
      return NextResponse.json(
        { success: false, error: "The selected dates are already booked for this room." },
        { status: 409 }
      );
    }

    // 2. Verify that dates are not manually closed by manager
    const daySettings = await getAllDaySettings();
    const start = new Date(checkIn);
    const end = new Date(checkOut);
    for (let d = new Date(start); d < end; d.setDate(d.getDate() + 1)) {
      const dStr = d.toISOString().split("T")[0];
      const setting = daySettings.find((s) => s.roomId === String(roomId) && s.date === dStr);
      if (setting && setting.isClosed) {
        return NextResponse.json(
          { success: false, error: `This room is closed for bookings on ${dStr}.` },
          { status: 400 }
        );
      }
    }

    const newBooking: Booking = {
      id: `VIO-${Math.floor(1000 + Math.random() * 9000)}`,
      guestName,
      email,
      phone,
      roomId: String(roomId),
      roomName: roomName || "Luxury Suite",
      checkIn,
      checkOut,
      totalPrice: Number(totalPrice) || 0,
      status: "Confirmed",
      source: "Direct Website",
      createdAt: new Date().toISOString(),
    };

    await saveBooking(newBooking);

    return NextResponse.json({ success: true, booking: newBooking });
  } catch (error) {
    console.error("Failed to create booking:", error);
    return NextResponse.json(
      { success: false, error: "Internal Server Error" },
      { status: 500 }
    );
  }
}

// PATCH /api/bookings - Update booking status
export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const { id, status } = body;

    if (!id || !status) {
      return NextResponse.json(
        { success: false, error: "Booking ID and status are required" },
        { status: 400 }
      );
    }

    const updated = await updateBookingStatus(id, status);
    if (!updated) {
      return NextResponse.json(
        { success: false, error: "Booking not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, booking: { id, status } });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
