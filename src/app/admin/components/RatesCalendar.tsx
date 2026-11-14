"use client";

import { useState, useEffect } from "react";

interface Booking {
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
  source: string;
}

interface DaySetting {
  roomId: string;
  date: string;
  isClosed: boolean;
  customPrice?: number;
  minStay?: number;
  note?: string;
}

interface RoomInfo {
  id: string;
  name: string;
  basePrice: number;
}

export default function RatesCalendar() {
  const [currentYear, setCurrentYear] = useState(2026);
  const [currentMonth, setCurrentMonth] = useState(10); // 0-indexed: 10 = November
  const [settings, setSettings] = useState<DaySetting[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [rooms, setRooms] = useState<RoomInfo[]>([
    { id: "1", name: "Quadruple Family Suite", basePrice: 16000 },
    { id: "2", name: "Deluxe Triple Room with Balcony", basePrice: 12000 },
  ]);
  const [loading, setLoading] = useState(true);
  const [selectedRoomFilter, setSelectedRoomFilter] = useState<string>("all");

  // Single Day Edit Modal
  const [editingDay, setEditingDay] = useState<{
    room: RoomInfo;
    date: string;
    setting?: DaySetting;
    booking?: Booking;
  } | null>(null);

  const [editIsClosed, setEditIsClosed] = useState(false);
  const [editPrice, setEditPrice] = useState("");
  const [editMinStay, setEditMinStay] = useState("1");
  const [editNote, setEditNote] = useState("");
  const [savingDay, setSavingDay] = useState(false);

  // Bulk Edit Modal
  const [isBulkOpen, setIsBulkOpen] = useState(false);
  const [bulkRoomId, setBulkRoomId] = useState("all");
  const [bulkStartDate, setBulkStartDate] = useState("");
  const [bulkEndDate, setBulkEndDate] = useState("");
  const [bulkStatusAction, setBulkStatusAction] = useState<"keep" | "open" | "close">("keep");
  const [bulkPrice, setBulkPrice] = useState("");
  const [bulkMinStay, setBulkMinStay] = useState("");
  const [bulkNote, setBulkNote] = useState("");
  const [savingBulk, setSavingBulk] = useState(false);

  // Fetch settings from API
  const fetchCalendarData = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/calendar-settings");
      const data = await res.json();
      if (data.success) {
        setSettings(data.settings || []);
        setBookings(data.bookings || []);
        if (data.rooms) setRooms(data.rooms);
      }
    } catch (err) {
      console.error("Failed to load calendar data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCalendarData();
  }, []);

  // Month Navigation
  const prevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(currentYear - 1);
    } else {
      setCurrentMonth(currentMonth - 1);
    }
  };

  const nextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(currentYear + 1);
    } else {
      setCurrentMonth(currentMonth + 1);
    }
  };

  const jumpToToday = () => {
    const now = new Date();
    setCurrentYear(now.getFullYear());
    setCurrentMonth(now.getMonth());
  };

  // Generate days of current month
  const getDaysInMonth = (year: number, month: number) => {
    const date = new Date(year, month, 1);
    const days: { dateStr: string; dayNum: number; dayName: string; isWeekend: boolean }[] = [];
    const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

    while (date.getMonth() === month) {
      const yearStr = date.getFullYear();
      const monthStr = String(date.getMonth() + 1).padStart(2, "0");
      const dayStr = String(date.getDate()).padStart(2, "0");
      const dayOfWeek = date.getDay();

      days.push({
        dateStr: `${yearStr}-${monthStr}-${dayStr}`,
        dayNum: date.getDate(),
        dayName: dayNames[dayOfWeek],
        isWeekend: dayOfWeek === 0 || dayOfWeek === 6,
      });

      date.setDate(date.getDate() + 1);
    }
    return days;
  };

  const monthDays = getDaysInMonth(currentYear, currentMonth);
  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  // Helper to find booking on a specific date for a room
  const getBookingForDate = (roomId: string, dateStr: string) => {
    return bookings.find(
      (b) =>
        b.roomId === roomId &&
        b.status !== "Cancelled" &&
        dateStr >= b.checkIn &&
        dateStr < b.checkOut
    );
  };

  // Helper to find day setting
  const getSettingForDate = (roomId: string, dateStr: string) => {
    return settings.find((s) => s.roomId === roomId && s.date === dateStr);
  };

  // Open single day editor
  const handleDayClick = (room: RoomInfo, dateStr: string) => {
    const setting = getSettingForDate(room.id, dateStr);
    const booking = getBookingForDate(room.id, dateStr);

    setEditingDay({ room, date: dateStr, setting, booking });
    setEditIsClosed(setting ? setting.isClosed : false);
    setEditPrice(setting?.customPrice ? String(setting.customPrice) : String(room.basePrice));
    setEditMinStay(setting?.minStay ? String(setting.minStay) : "1");
    setEditNote(setting?.note || "");
  };

  // Save single day
  const handleSaveDay = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDay) return;

    setSavingDay(true);
    try {
      const res = await fetch("/api/calendar-settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          roomId: editingDay.room.id,
          date: editingDay.date,
          isClosed: editIsClosed,
          customPrice: editPrice ? Number(editPrice) : editingDay.room.basePrice,
          minStay: editMinStay ? Number(editMinStay) : 1,
          note: editNote,
        }),
      });

      const data = await res.json();
      if (data.success) {
        await fetchCalendarData();
        setEditingDay(null);
      } else {
        alert(data.error || "Failed to update day settings");
      }
    } catch (err) {
      alert("Error saving settings");
    } finally {
      setSavingDay(false);
    }
  };

  // Save bulk
  const handleSaveBulk = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bulkStartDate || !bulkEndDate) {
      alert("Please select start and end dates.");
      return;
    }

    setSavingBulk(true);
    try {
      const res = await fetch("/api/calendar-settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bulk: true,
          roomId: bulkRoomId,
          startDate: bulkStartDate,
          endDate: bulkEndDate,
          isClosed: bulkStatusAction === "keep" ? undefined : bulkStatusAction === "close",
          customPrice: bulkPrice ? Number(bulkPrice) : undefined,
          minStay: bulkMinStay ? Number(bulkMinStay) : undefined,
          note: bulkNote,
        }),
      });

      const data = await res.json();
      if (data.success) {
        await fetchCalendarData();
        setIsBulkOpen(false);
      } else {
        alert(data.error || "Failed to bulk update");
      }
    } catch (err) {
      alert("Error saving bulk settings");
    } finally {
      setSavingBulk(false);
    }
  };

  const filteredRooms = selectedRoomFilter === "all"
    ? rooms
    : rooms.filter((r) => r.id === selectedRoomFilter);

  return (
    <div className="space-y-6">
      {/* Top Controls Bar */}
      <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-sm flex flex-col lg:flex-row items-center justify-between gap-4">
        {/* Month Selector */}
        <div className="flex items-center gap-3">
          <button
            onClick={prevMonth}
            className="w-9 h-9 rounded-lg border border-stone-300 hover:bg-stone-100 flex items-center justify-center text-stone-700 font-bold transition"
            title="Previous Month"
          >
            ◀
          </button>
          <div className="text-center min-w-[180px]">
            <h3 className="font-serif text-lg font-bold text-stone-900">
              {monthNames[currentMonth]} {currentYear}
            </h3>
            <span className="text-[11px] text-stone-500 uppercase tracking-wider">
              Extranet Rates & Availability
            </span>
          </div>
          <button
            onClick={nextMonth}
            className="w-9 h-9 rounded-lg border border-stone-300 hover:bg-stone-100 flex items-center justify-center text-stone-700 font-bold transition"
            title="Next Month"
          >
            ▶
          </button>
          <button
            onClick={jumpToToday}
            className="text-xs bg-stone-100 hover:bg-stone-200 text-stone-700 px-3 py-1.5 rounded-md font-semibold transition ml-1"
          >
            Today
          </button>
        </div>

        {/* Room Filter & Actions */}
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={selectedRoomFilter}
            onChange={(e) => setSelectedRoomFilter(e.target.value)}
            className="border border-stone-300 rounded-lg px-3 py-2 text-xs font-semibold text-stone-700 bg-stone-50 focus:outline-none"
          >
            <option value="all">All Rooms (2 Accommodations)</option>
            <option value="1">Room 1: Quadruple Family Suite</option>
            <option value="2">Room 2: Deluxe Triple Room with Balcony</option>
          </select>

          <button
            onClick={() => {
              setBulkStartDate(`${currentYear}-${String(currentMonth + 1).padStart(2, "0")}-01`);
              setBulkEndDate(`${currentYear}-${String(currentMonth + 1).padStart(2, "0")}-15`);
              setIsBulkOpen(true);
            }}
            className="bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold px-4 py-2 rounded-lg text-xs uppercase tracking-wider transition shadow-sm flex items-center gap-1.5"
          >
            <span>⚡</span> Bulk Update
          </button>

          <button
            onClick={fetchCalendarData}
            disabled={loading}
            className="border border-stone-300 hover:bg-stone-100 text-stone-700 font-semibold px-3 py-2 rounded-lg text-xs transition"
          >
            {loading ? "Refreshing..." : "🔄 Refresh"}
          </button>
        </div>
      </div>

      {/* Extranet Legend */}
      <div className="flex flex-wrap items-center gap-6 px-4 text-xs text-stone-600">
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-emerald-500"></span>
          <span><strong>Open</strong> (Available for Guest Booking)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-blue-600"></span>
          <span><strong>Booked</strong> (Website, Airbnb, Booking.com)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-rose-500"></span>
          <span><strong>Closed / Blocked</strong> (Stop Sales by Manager)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="text-amber-600 font-bold">⚡ Rs. XX,XXX</span>
          <span><strong>Custom Price</strong> (Seasonal rate override)</span>
        </div>
        <div className="text-[11px] text-stone-400 italic ml-auto">
          💡 Click any date box to edit rates or block/open.
        </div>
      </div>

      {/* Main Extranet Grid per Room */}
      <div className="space-y-8">
        {filteredRooms.map((room) => (
          <div
            key={room.id}
            className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden"
          >
            {/* Room Header Banner */}
            <div className="bg-stone-900 text-white px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <span className="w-8 h-8 rounded-lg bg-amber-500/20 border border-amber-500/40 text-amber-400 font-bold flex items-center justify-center text-sm font-mono">
                  #{room.id}
                </span>
                <div>
                  <h4 className="font-serif font-bold text-base text-white">
                    {room.name}
                  </h4>
                  <span className="text-xs text-stone-400">
                    Standard Base Rate: <strong className="text-amber-400">Rs. {room.basePrice.toLocaleString()}/night</strong>
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 text-xs">
                <span className="bg-stone-800 text-stone-300 px-3 py-1 rounded-full border border-stone-700">
                  {room.id === "1" ? "4 Guests" : "3 Guests"}
                </span>
                <span className="bg-emerald-950/80 text-emerald-400 border border-emerald-800/80 px-3 py-1 rounded-full font-medium">
                  Active in Booking Engine
                </span>
              </div>
            </div>

            {/* Scrollable Month Calendar Matrix */}
            <div className="overflow-x-auto pb-2">
              <div className="min-w-[980px] p-4">
                {/* Day Header Row */}
                <div className="grid grid-cols-[repeat(31,minmax(80px,1fr))] gap-1.5 mb-2">
                  {monthDays.map((d) => (
                    <div
                      key={d.dateStr}
                      className={`text-center py-2 rounded-t-lg border text-xs ${
                        d.isWeekend
                          ? "bg-amber-50/70 border-amber-200 font-bold text-amber-900"
                          : "bg-stone-50 border-stone-200 text-stone-700 font-semibold"
                      }`}
                    >
                      <div className="text-[10px] uppercase">{d.dayName}</div>
                      <div className="text-sm font-bold font-mono">{d.dayNum}</div>
                    </div>
                  ))}
                </div>

                {/* Day Cells Row */}
                <div className="grid grid-cols-[repeat(31,minmax(80px,1fr))] gap-1.5">
                  {monthDays.map((d) => {
                    const setting = getSettingForDate(room.id, d.dateStr);
                    const booking = getBookingForDate(room.id, d.dateStr);

                    const isClosed = setting?.isClosed ?? false;
                    const isBooked = Boolean(booking);
                    const price = setting?.customPrice ?? room.basePrice;
                    const isCustomPrice = setting?.customPrice !== undefined && setting.customPrice !== room.basePrice;
                    const minStay = setting?.minStay ?? 1;

                    return (
                      <div
                        key={d.dateStr}
                        onClick={() => handleDayClick(room, d.dateStr)}
                        className={`h-28 rounded-b-lg border p-1.5 flex flex-col justify-between cursor-pointer transition select-none hover:shadow-md hover:scale-[1.02] ${
                          isBooked
                            ? "bg-blue-50/80 border-blue-300 hover:border-blue-500"
                            : isClosed
                            ? "bg-rose-50/80 border-rose-300 hover:border-rose-500"
                            : "bg-white border-stone-200 hover:border-amber-400"
                        }`}
                      >
                        {/* Status Badge */}
                        <div className="flex items-center justify-between gap-1">
                          {isBooked ? (
                            <span className="bg-blue-600 text-white text-[9px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wider truncate w-full text-center">
                              Booked
                            </span>
                          ) : isClosed ? (
                            <span className="bg-rose-600 text-white text-[9px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wider truncate w-full text-center">
                              Closed
                            </span>
                          ) : (
                            <span className="bg-emerald-100 text-emerald-800 border border-emerald-300 text-[9px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wider truncate w-full text-center">
                              Open
                            </span>
                          )}
                        </div>

                        {/* Middle Info: Guest Name or Closed Reason */}
                        <div className="my-auto text-center overflow-hidden">
                          {isBooked && booking ? (
                            <div className="text-[10px] font-semibold text-blue-950 truncate" title={booking.guestName}>
                              {booking.guestName.split(" ")[0]}
                              <div className="text-[8px] text-blue-700 truncate font-mono">
                                {booking.source.split(" ")[0]}
                              </div>
                            </div>
                          ) : isClosed ? (
                            <div className="text-[10px] text-rose-800 font-medium truncate" title={setting?.note || "Blocked"}>
                              {setting?.note || "Stop Sales"}
                            </div>
                          ) : (
                            <div className="text-[10px] text-emerald-700 font-medium">
                              Avail.
                            </div>
                          )}
                        </div>

                        {/* Bottom Row: Price & Min Stay */}
                        <div className="pt-1 border-t border-stone-200/80 flex items-center justify-between text-[11px]">
                          <span
                            className={`font-mono font-bold ${
                              isCustomPrice ? "text-amber-700 font-black" : "text-stone-800"
                            }`}
                          >
                            Rs. {price.toLocaleString()}
                            {isCustomPrice && <span className="text-[9px] text-amber-600 ml-0.5">⚡</span>}
                          </span>

                          {minStay > 1 && (
                            <span className="text-[9px] bg-stone-200 text-stone-700 px-1 rounded font-medium">
                              {minStay}n
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* ======================================================== */}
      {/* MODAL 1: SINGLE DAY RATE & STATUS EDITOR */}
      {/* ======================================================== */}
      {editingDay && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-stone-200 relative">
            <button
              onClick={() => setEditingDay(null)}
              className="absolute top-4 right-4 text-stone-400 hover:text-stone-800 text-lg font-bold"
            >
              ✕
            </button>

            <div className="mb-5">
              <span className="text-xs uppercase tracking-widest text-amber-700 font-bold">
                Extranet Day Editor
              </span>
              <h3 className="font-serif text-xl font-bold text-stone-900 mt-1">
                {editingDay.room.name}
              </h3>
              <p className="text-xs text-stone-500 font-mono mt-0.5">
                📅 Date: <strong>{editingDay.date}</strong>
              </p>
            </div>

            {/* If booked alert */}
            {editingDay.booking && (
              <div className="bg-blue-50 border border-blue-200 p-3.5 rounded-xl text-xs text-blue-900 mb-4 space-y-1">
                <div className="font-bold flex items-center gap-1.5">
                  <span>🔵</span> Currently Booked
                </div>
                <div>Guest: <strong>{editingDay.booking.guestName}</strong></div>
                <div>Channel: {editingDay.booking.source} (Ref: {editingDay.booking.id})</div>
                <div>Dates: {editingDay.booking.checkIn} to {editingDay.booking.checkOut}</div>
              </div>
            )}

            <form onSubmit={handleSaveDay} className="space-y-4">
              {/* Status Toggle */}
              <div className="p-3 bg-stone-50 rounded-xl border border-stone-200">
                <label className="block text-xs uppercase font-semibold text-stone-700 mb-2">
                  Room Availability Status
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setEditIsClosed(false)}
                    className={`py-2 px-3 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 ${
                      !editIsClosed
                        ? "bg-emerald-600 text-white shadow-sm"
                        : "bg-white border border-stone-300 text-stone-600 hover:bg-stone-100"
                    }`}
                  >
                    <span>🟢</span> Open for Sale
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditIsClosed(true)}
                    className={`py-2 px-3 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 ${
                      editIsClosed
                        ? "bg-rose-600 text-white shadow-sm"
                        : "bg-white border border-stone-300 text-stone-600 hover:bg-stone-100"
                    }`}
                  >
                    <span>🔴</span> Close (Stop Sales)
                  </button>
                </div>
              </div>

              {/* Price Override */}
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="text-xs uppercase font-semibold text-stone-700">
                    Nightly Rate (LKR / Rs.)
                  </label>
                  <button
                    type="button"
                    onClick={() => setEditPrice(String(editingDay.room.basePrice))}
                    className="text-[10px] text-amber-700 hover:underline font-medium"
                  >
                    Reset to base (Rs. {editingDay.room.basePrice.toLocaleString()})
                  </button>
                </div>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-stone-500 font-bold text-xs">Rs.</span>
                  <input
                    type="number"
                    min="1"
                    required
                    value={editPrice}
                    onChange={(e) => setEditPrice(e.target.value)}
                    className="w-full border border-stone-300 rounded-lg pl-9 pr-3 py-2 text-sm font-semibold font-mono focus:ring-2 focus:ring-amber-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Min Stay */}
              <div>
                <label className="block text-xs uppercase font-semibold text-stone-700 mb-1">
                  Minimum Stay Required
                </label>
                <select
                  value={editMinStay}
                  onChange={(e) => setEditMinStay(e.target.value)}
                  className="w-full border border-stone-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-amber-500 focus:outline-none"
                >
                  <option value="1">1 Night (Standard)</option>
                  <option value="2">2 Nights (Weekend / Holiday min)</option>
                  <option value="3">3 Nights (Peak season)</option>
                </select>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-xs uppercase font-semibold text-stone-700 mb-1">
                  Manager Note (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Walk-in guest, Maintenance, Peak rate..."
                  value={editNote}
                  onChange={(e) => setEditNote(e.target.value)}
                  className="w-full border border-stone-300 rounded-lg p-2 text-xs focus:ring-2 focus:ring-amber-500 focus:outline-none"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingDay(null)}
                  className="w-1/2 bg-stone-200 hover:bg-stone-300 text-stone-800 py-2.5 rounded-lg text-xs font-semibold uppercase tracking-wider transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingDay}
                  className="w-1/2 bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold py-2.5 rounded-lg text-xs uppercase tracking-wider transition shadow-md shadow-amber-600/20"
                >
                  {savingDay ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL 2: BULK UPDATE DATES */}
      {/* ======================================================== */}
      {isBulkOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-stone-200 relative">
            <button
              onClick={() => setIsBulkOpen(false)}
              className="absolute top-4 right-4 text-stone-400 hover:text-stone-800 text-lg font-bold"
            >
              ✕
            </button>

            <div className="mb-5">
              <span className="text-xs uppercase tracking-widest text-amber-700 font-bold">
                ⚡ Extranet Bulk Tool
              </span>
              <h3 className="font-serif text-xl font-bold text-stone-900 mt-1">
                Bulk Update Rates & Availability
              </h3>
              <p className="text-xs text-stone-500 mt-0.5">
                Update prices or open/close dates across multiple days and rooms at once.
              </p>
            </div>

            <form onSubmit={handleSaveBulk} className="space-y-4 text-left">
              {/* Target Room */}
              <div>
                <label className="block text-xs uppercase font-semibold text-stone-700 mb-1">
                  Select Room(s)
                </label>
                <select
                  value={bulkRoomId}
                  onChange={(e) => setBulkRoomId(e.target.value)}
                  className="w-full border border-stone-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-amber-500 focus:outline-none"
                >
                  <option value="all">Both Rooms (All Accommodations)</option>
                  <option value="1">Room 1: Quadruple Family Suite</option>
                  <option value="2">Room 2: Deluxe Triple Room with Balcony</option>
                </select>
              </div>

              {/* Date Range */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs uppercase font-semibold text-stone-700 mb-1">
                    Start Date
                  </label>
                  <input
                    type="date"
                    required
                    value={bulkStartDate}
                    onChange={(e) => setBulkStartDate(e.target.value)}
                    className="w-full border border-stone-300 rounded-lg p-2 text-xs focus:ring-2 focus:ring-amber-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase font-semibold text-stone-700 mb-1">
                    End Date
                  </label>
                  <input
                    type="date"
                    required
                    value={bulkEndDate}
                    onChange={(e) => setBulkEndDate(e.target.value)}
                    className="w-full border border-stone-300 rounded-lg p-2 text-xs focus:ring-2 focus:ring-amber-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Status Action */}
              <div>
                <label className="block text-xs uppercase font-semibold text-stone-700 mb-1">
                  Availability Action
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setBulkStatusAction("keep")}
                    className={`py-2 px-2 rounded-lg text-xs font-semibold transition ${
                      bulkStatusAction === "keep"
                        ? "bg-stone-900 text-white"
                        : "bg-stone-100 border border-stone-300 text-stone-600"
                    }`}
                  >
                    No Change
                  </button>
                  <button
                    type="button"
                    onClick={() => setBulkStatusAction("open")}
                    className={`py-2 px-2 rounded-lg text-xs font-semibold transition ${
                      bulkStatusAction === "open"
                        ? "bg-emerald-600 text-white"
                        : "bg-stone-100 border border-stone-300 text-stone-600"
                    }`}
                  >
                    Open 🟢
                  </button>
                  <button
                    type="button"
                    onClick={() => setBulkStatusAction("close")}
                    className={`py-2 px-2 rounded-lg text-xs font-semibold transition ${
                      bulkStatusAction === "close"
                        ? "bg-rose-600 text-white"
                        : "bg-stone-100 border border-stone-300 text-stone-600"
                    }`}
                  >
                    Close 🔴
                  </button>
                </div>
              </div>

              {/* Bulk Price */}
              <div>
                <label className="block text-xs uppercase font-semibold text-stone-700 mb-1">
                  Override Price (LKR / Rs.) - Leave blank to keep current
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-stone-500 font-bold text-xs">Rs.</span>
                  <input
                    type="number"
                    min="1"
                    placeholder="e.g. 20000"
                    value={bulkPrice}
                    onChange={(e) => setBulkPrice(e.target.value)}
                    className="w-full border border-stone-300 rounded-lg pl-9 pr-3 py-2 text-sm font-mono focus:ring-2 focus:ring-amber-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Bulk Min Stay */}
              <div>
                <label className="block text-xs uppercase font-semibold text-stone-700 mb-1">
                  Minimum Stay (Optional)
                </label>
                <select
                  value={bulkMinStay}
                  onChange={(e) => setBulkMinStay(e.target.value)}
                  className="w-full border border-stone-300 rounded-lg p-2 text-xs focus:ring-2 focus:ring-amber-500 focus:outline-none"
                >
                  <option value="">Keep current min stay</option>
                  <option value="1">1 Night</option>
                  <option value="2">2 Nights</option>
                  <option value="3">3 Nights</option>
                </select>
              </div>

              {/* Bulk Note */}
              <div>
                <label className="block text-xs uppercase font-semibold text-stone-700 mb-1">
                  Note / Campaign Tag
                </label>
                <input
                  type="text"
                  placeholder="e.g. April Nuwara Eliya Season, Christmas Peak..."
                  value={bulkNote}
                  onChange={(e) => setBulkNote(e.target.value)}
                  className="w-full border border-stone-300 rounded-lg p-2 text-xs focus:ring-2 focus:ring-amber-500 focus:outline-none"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsBulkOpen(false)}
                  className="w-1/2 bg-stone-200 hover:bg-stone-300 text-stone-800 py-2.5 rounded-lg text-xs font-semibold uppercase tracking-wider transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingBulk}
                  className="w-1/2 bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold py-2.5 rounded-lg text-xs uppercase tracking-wider transition shadow-md shadow-amber-600/20"
                >
                  {savingBulk ? "Applying..." : "Apply to Dates"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
