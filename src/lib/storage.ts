import fs from "fs";
import path from "path";

export interface Booking {
  id: string;
  guestName: string;
  email: string;
  phone: string;
  roomId: string;
  roomName: string;
  checkIn: string;
  checkOut: string;
  totalPrice: number;
  status: "Confirmed" | "Pending" | "Cancelled";
  source: "Direct Website" | "Airbnb (iCal)" | "Booking.com (iCal)";
  createdAt: string;
}

const dataDir = path.join(process.cwd(), "data");
const filePath = path.join(dataDir, "bookings.json");

function ensureFileExists() {
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  if (!fs.existsSync(filePath)) {
    const initialBookings: Booking[] = [
      {
        id: "VIO-8421",
        guestName: "Kasun Perera",
        email: "kasun@example.com",
        phone: "+94 77 663 6606",
        roomId: "1",
        roomName: "Quadruple Family Suite",
        checkIn: "2026-11-20",
        checkOut: "2026-11-22",
        totalPrice: 32000,
        status: "Confirmed",
        source: "Direct Website",
        createdAt: new Date().toISOString(),
      },
      {
        id: "VIO-3915",
        guestName: "Sarah & Mark Jenkins",
        email: "sarah@airbnb.guest",
        phone: "Via Airbnb",
        roomId: "2",
        roomName: "Deluxe Triple Room with Balcony",
        checkIn: "2026-11-25",
        checkOut: "2026-11-28",
        totalPrice: 36000,
        status: "Confirmed",
        source: "Airbnb (iCal)",
        createdAt: new Date().toISOString(),
      },
    ];
    fs.writeFileSync(filePath, JSON.stringify(initialBookings, null, 2), "utf-8");
  }
}

export function getAllBookings(): Booking[] {
  ensureFileExists();
  try {
    const data = fs.readFileSync(filePath, "utf-8");
    return JSON.parse(data) as Booking[];
  } catch (error) {
    console.error("Error reading bookings file:", error);
    return [];
  }
}

export function saveBooking(booking: Booking): Booking {
  ensureFileExists();
  const bookings = getAllBookings();
  bookings.unshift(booking);
  fs.writeFileSync(filePath, JSON.stringify(bookings, null, 2), "utf-8");
  return booking;
}

export function updateBookingStatus(
  id: string,
  status: "Confirmed" | "Pending" | "Cancelled"
): Booking | null {
  ensureFileExists();
  const bookings = getAllBookings();
  const index = bookings.findIndex((b) => b.id === id);
  if (index === -1) return null;

  bookings[index].status = status;
  fs.writeFileSync(filePath, JSON.stringify(bookings, null, 2), "utf-8");
  return bookings[index];
}
