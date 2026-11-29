import { dbGetAllBookings, dbSaveBooking, dbUpdateBookingStatus, BookingRecord } from "./db";

export type Booking = BookingRecord;

export async function getAllBookings(): Promise<Booking[]> {
  return await dbGetAllBookings();
}

export async function saveBooking(booking: Booking): Promise<Booking> {
  return await dbSaveBooking(booking);
}

export async function updateBookingStatus(
  id: string,
  status: "Confirmed" | "Pending" | "Cancelled"
): Promise<boolean> {
  return await dbUpdateBookingStatus(id, status);
}
