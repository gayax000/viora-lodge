"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import RatesCalendar from "./components/RatesCalendar";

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
  source: "Direct Website" | "Airbnb (iCal)" | "Booking.com (iCal)";
  createdAt?: string;
}

export default function AdminDashboard() {
  // Authentication State
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [pinInput, setPinInput] = useState("");
  const [pinError, setPinError] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);

  const [activeTab, setActiveTab] = useState<"calendar" | "bookings" | "ical">("calendar");
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  // iCal import form state
  const [selectedRoomId, setSelectedRoomId] = useState("1");
  const [selectedChannel, setSelectedChannel] = useState("Booking.com");
  const [externalIcalUrl, setExternalIcalUrl] = useState("");
  const [syncLoading, setSyncLoading] = useState(false);
  const [syncFeedback, setSyncFeedback] = useState<string | null>(null);

  // Synced OTA Channels
  interface SyncedChannel {
    id: string;
    roomId: string;
    channelName: string;
    icalUrl: string;
    lastSynced?: string;
  }
  const [channels, setChannels] = useState<SyncedChannel[]>([]);
  const [syncAllLoading, setSyncAllLoading] = useState(false);

  // Check login session on mount
  useEffect(() => {
    if (typeof window !== "undefined") {
      const auth = sessionStorage.getItem("viora_admin_auth");
      if (auth === "true") {
        setIsAuthenticated(true);
        fetchBookings();
        fetchChannels();
      }
      setAuthChecked(true);
    }
  }, []);

  const fetchChannels = async () => {
    try {
      const res = await fetch("/api/channels");
      const data = await res.json();
      if (data.success && data.channels) {
        setChannels(data.channels);
      }
    } catch (err) {
      console.error("Failed to load channels:", err);
    }
  };

  const handleSyncAll = async () => {
    setSyncAllLoading(true);
    try {
      const res = await fetch("/api/channels", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "sync_all" }),
      });
      const data = await res.json();
      if (data.success) {
        setSyncFeedback(`Successfully synced ${data.channelsSynced} channel(s)! (${data.newReservationsImported} new bookings added)`);
        fetchBookings();
        fetchChannels();
      } else {
        setSyncFeedback(`Sync note: ${data.errors?.join(", ") || "Completed with warnings"}`);
      }
    } catch {
      setSyncFeedback("Network error while syncing channels.");
    } finally {
      setSyncAllLoading(false);
    }
  };

  const handleDeleteChannel = async (id: string) => {
    if (!confirm("Are you sure you want to disconnect this OTA channel?")) return;
    try {
      const res = await fetch(`/api/channels?id=${encodeURIComponent(id)}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        fetchChannels();
      }
    } catch {
      alert("Failed to disconnect channel");
    }
  };

  // Fetch real bookings from API
  const fetchBookings = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/bookings");
      const data = await res.json();
      if (data.success && data.bookings) {
        setBookings(data.bookings);
      }
    } catch (err) {
      console.error("Failed to load bookings:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    // Default PIN: 2424 (based on Address No. 24/2, Wajirapura)
    if (pinInput === "2424" || pinInput === "admin2424") {
      sessionStorage.setItem("viora_admin_auth", "true");
      setIsAuthenticated(true);
      setPinError(false);
      fetchBookings();
      fetchChannels();
    } else {
      setPinError(true);
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem("viora_admin_auth");
    setIsAuthenticated(false);
    setPinInput("");
  };

  // Update status (e.g. Confirm or Cancel)
  const handleUpdateStatus = async (id: string, newStatus: "Confirmed" | "Cancelled") => {
    try {
      const res = await fetch("/api/bookings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status: newStatus }),
      });
      const data = await res.json();
      if (data.success) {
        fetchBookings();
      }
    } catch (err) {
      alert("Failed to update status");
    }
  };

  // Sync external iCal
  const handleImportIcal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!externalIcalUrl) return;

    setSyncLoading(true);
    setSyncFeedback(null);

    const roomNames: Record<string, string> = {
      "1": "Quadruple Family Suite",
      "2": "Deluxe Triple Room with Balcony",
    };

    try {
      const res = await fetch("/api/calendar/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          roomId: selectedRoomId,
          roomName: roomNames[selectedRoomId],
          icalUrl: externalIcalUrl,
          channel: selectedChannel,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setSyncFeedback(data.message || "Calendar synchronized successfully!");
        setExternalIcalUrl("");
        fetchBookings();
        fetchChannels();
      } else {
        setSyncFeedback(`Error: ${data.error || "Failed to sync"}`);
      }
    } catch (err) {
      setSyncFeedback("Network error while syncing calendar.");
    } finally {
      setSyncLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    alert("iCal URL copied to clipboard! You can paste this in Airbnb / Booking.com.");
  };

  const roomsList = [
    { id: "1", name: "Quadruple Family Suite" },
    { id: "2", name: "Deluxe Triple Room with Balcony" },
  ];

  // 1. Loading check
  if (!authChecked) {
    return (
      <div className="min-h-screen bg-stone-950 flex items-center justify-center text-stone-500 text-sm">
        Loading Manager Portal...
      </div>
    );
  }

  // 2. Security PIN Gate (Shown when not authenticated)
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-stone-950 flex items-center justify-center p-6 text-stone-200">
        <div className="w-full max-w-md bg-stone-900 border border-stone-800 rounded-2xl p-8 shadow-2xl relative text-center">
          <div className="w-14 h-14 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-center text-2xl mx-auto mb-4">
            🔐
          </div>
          <h1 className="font-serif text-2xl text-white font-medium">Hotel Manager Portal</h1>
          <p className="text-xs text-stone-400 mt-1 mb-6">
            Private management portal for Viora Lodge bookings and OTA channel synchronization.
          </p>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <input
                type="password"
                maxLength={10}
                placeholder="Enter Manager PIN"
                value={pinInput}
                onChange={(e) => {
                  setPinInput(e.target.value);
                  setPinError(false);
                }}
                className={`w-full bg-stone-950 border ${
                  pinError ? "border-rose-500 focus:ring-rose-500" : "border-stone-700 focus:ring-amber-500"
                } rounded-xl px-4 py-3 text-center text-lg tracking-widest text-white focus:outline-none focus:ring-2`}
                autoFocus
              />
              {pinError && (
                <p className="text-rose-400 text-xs mt-2">
                  Incorrect PIN. Please try again.
                </p>
              )}
            </div>

            <button
              type="submit"
              className="w-full bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold py-3 rounded-xl text-xs uppercase tracking-widest transition shadow-lg shadow-amber-600/20"
            >
              Unlock Dashboard
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-stone-800 flex items-center justify-between text-xs text-stone-400">
            <span>PIN: <strong className="text-amber-400 font-mono">2424</strong></span>
            <Link href="/" className="hover:text-amber-400 transition">
              ← Return to Website
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // 3. Authenticated Admin Dashboard
  return (
    <div className="min-h-screen bg-stone-100 text-stone-900 font-sans">
      {/* Admin Topbar */}
      <header className="bg-stone-950 text-white border-b border-stone-800 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-xl font-serif font-bold text-amber-400">VIORA</span>
            <span className="text-xs uppercase tracking-widest bg-stone-800 text-stone-300 px-2.5 py-1 rounded">
              Hotel Manager Admin
            </span>
          </div>

          <div className="flex items-center gap-3 text-sm">
            <button
              onClick={fetchBookings}
              className="text-stone-400 hover:text-white text-xs uppercase tracking-wider flex items-center gap-1 transition"
            >
              🔄 Refresh
            </button>
            <Link
              href="/"
              className="bg-stone-800 hover:bg-stone-700 text-stone-300 font-medium px-3.5 py-1.5 rounded-lg text-xs uppercase tracking-wider transition"
            >
              ← Hotel Site
            </Link>
            <button
              onClick={handleLogout}
              className="bg-rose-950/80 hover:bg-rose-900 border border-rose-800/80 text-rose-300 font-semibold px-3 py-1.5 rounded-lg text-xs uppercase tracking-wider transition"
            >
              🔒 Logout
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Stats Row */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white p-5 rounded-xl border border-stone-200 shadow-sm">
            <span className="text-xs uppercase font-semibold text-stone-500">Total Bookings</span>
            <p className="text-2xl font-bold text-stone-900 mt-1">{bookings.length}</p>
          </div>
          <div className="bg-white p-5 rounded-xl border border-stone-200 shadow-sm">
            <span className="text-xs uppercase font-semibold text-stone-500">Confirmed</span>
            <p className="text-2xl font-bold text-emerald-600 mt-1">
              {bookings.filter((b) => b.status === "Confirmed").length}
            </p>
          </div>
          <div className="bg-white p-5 rounded-xl border border-stone-200 shadow-sm">
            <span className="text-xs uppercase font-semibold text-stone-500">Total Revenue (Est.)</span>
            <p className="text-2xl font-bold text-stone-900 mt-1 font-mono">
              Rs. {bookings.reduce((sum, b) => (b.status === "Confirmed" ? sum + b.totalPrice : sum), 0).toLocaleString()}
            </p>
          </div>
          <div className="bg-white p-5 rounded-xl border border-stone-200 shadow-sm">
            <span className="text-xs uppercase font-semibold text-stone-500">Active Rooms</span>
            <p className="text-2xl font-bold text-amber-600 mt-1">2 Rooms</p>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-stone-300 mb-6 overflow-x-auto">
          <button
            onClick={() => setActiveTab("calendar")}
            className={`py-3 px-6 text-sm font-semibold border-b-2 transition shrink-0 ${
              activeTab === "calendar"
                ? "border-amber-600 text-amber-700 bg-white rounded-t-lg"
                : "border-transparent text-stone-500 hover:text-stone-800"
            }`}
          >
            📅 Rates & Availability (Extranet Calendar)
          </button>
          <button
            onClick={() => setActiveTab("bookings")}
            className={`py-3 px-6 text-sm font-semibold border-b-2 transition shrink-0 ${
              activeTab === "bookings"
                ? "border-amber-600 text-amber-700 bg-white rounded-t-lg"
                : "border-transparent text-stone-500 hover:text-stone-800"
            }`}
          >
            📋 All Reservations ({bookings.length})
          </button>
          <button
            onClick={() => setActiveTab("ical")}
            className={`py-3 px-6 text-sm font-semibold border-b-2 transition shrink-0 ${
              activeTab === "ical"
                ? "border-amber-600 text-amber-700 bg-white rounded-t-lg"
                : "border-transparent text-stone-500 hover:text-stone-800"
            }`}
          >
            🔄 2-Way iCal Channel Sync (Airbnb / Booking.com)
          </button>
        </div>

        {/* TAB 0: RATES & AVAILABILITY CALENDAR */}
        {activeTab === "calendar" && <RatesCalendar />}

        {/* TAB 1: ALL BOOKINGS TABLE */}
        {activeTab === "bookings" && (
          <div className="bg-white rounded-xl border border-stone-200 shadow-sm overflow-hidden">
            <div className="p-5 border-b border-stone-100 flex justify-between items-center">
              <div>
                <h3 className="font-serif text-lg font-bold text-stone-900">Reservations Master List</h3>
                <p className="text-xs text-stone-500">
                  Bookings stored persistently in database. Updates directly from the website and OTA channels.
                </p>
              </div>
            </div>

            {loading ? (
              <div className="p-8 text-center text-stone-500 text-sm">Loading bookings from database...</div>
            ) : bookings.length === 0 ? (
              <div className="p-8 text-center text-stone-500 text-sm">No reservations found.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-stone-50 border-b border-stone-200 text-xs uppercase text-stone-500 font-medium">
                    <tr>
                      <th className="py-3 px-4">Ref #</th>
                      <th className="py-3 px-4">Guest Details</th>
                      <th className="py-3 px-4">Room</th>
                      <th className="py-3 px-4">Check-in / Out</th>
                      <th className="py-3 px-4">Total</th>
                      <th className="py-3 px-4">Channel</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {bookings.map((booking) => (
                      <tr key={booking.id} className="hover:bg-stone-50 transition">
                        <td className="py-4 px-4 font-mono text-xs font-bold text-amber-700">
                          {booking.id}
                        </td>
                        <td className="py-4 px-4">
                          <div className="font-medium text-stone-900">{booking.guestName}</div>
                          <div className="text-xs text-stone-500">{booking.email}</div>
                          <div className="text-xs text-stone-400">{booking.phone}</div>
                        </td>
                        <td className="py-4 px-4 font-medium text-stone-800">
                          {booking.roomName}
                        </td>
                        <td className="py-4 px-4 text-xs text-stone-600">
                          <div>In: <span className="font-semibold">{booking.checkIn}</span></div>
                          <div>Out: <span className="font-semibold">{booking.checkOut}</span></div>
                        </td>
                        <td className="py-4 px-4 font-bold text-stone-900 font-mono">
                          Rs. {booking.totalPrice.toLocaleString()}
                        </td>
                        <td className="py-4 px-4">
                          <span
                            className={`text-xs px-2.5 py-1 rounded border font-medium ${
                              booking.source === "Direct Website"
                                ? "bg-amber-50 text-amber-800 border-amber-200"
                                : "bg-blue-50 text-blue-800 border-blue-200"
                            }`}
                          >
                            {booking.source}
                          </span>
                        </td>
                        <td className="py-4 px-4">
                          <span
                            className={`text-xs px-2.5 py-1 rounded-full font-semibold ${
                              booking.status === "Confirmed"
                                ? "bg-emerald-100 text-emerald-700"
                                : booking.status === "Cancelled"
                                ? "bg-rose-100 text-rose-700"
                                : "bg-amber-100 text-amber-700"
                            }`}
                          >
                            {booking.status}
                          </span>
                        </td>
                        <td className="py-4 px-4 text-right space-x-1.5 whitespace-nowrap">
                          {booking.phone && !booking.phone.startsWith("Via") && (
                            <a
                              href={`https://wa.me/${
                                booking.phone.replace(/[^0-9]/g, "").startsWith("0")
                                  ? "94" + booking.phone.replace(/[^0-9]/g, "").slice(1)
                                  : booking.phone.replace(/[^0-9]/g, "")
                              }?text=${encodeURIComponent(
                                `Hello ${booking.guestName}! This is Viora Lodge, Nuwara Eliya. We have received your booking (${booking.id}) for ${booking.roomName} from ${booking.checkIn} to ${booking.checkOut}. Your reservation is confirmed! We look forward to welcoming you to the cool hills. ☕🌿`
                              )}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-xs bg-emerald-600 hover:bg-emerald-700 text-white px-2.5 py-1 rounded inline-flex items-center gap-1 transition font-medium"
                              title="Message guest directly on WhatsApp"
                            >
                              <span>💬</span> WhatsApp
                            </a>
                          )}
                          {booking.status !== "Confirmed" && (
                            <button
                              onClick={() => handleUpdateStatus(booking.id, "Confirmed")}
                              className="text-xs bg-emerald-700 hover:bg-emerald-800 text-white px-2.5 py-1 rounded transition font-medium"
                            >
                              Confirm
                            </button>
                          )}
                          {booking.status !== "Cancelled" && (
                            <button
                              onClick={() => handleUpdateStatus(booking.id, "Cancelled")}
                              className="text-xs bg-stone-200 hover:bg-rose-600 hover:text-white text-stone-700 px-2.5 py-1 rounded transition font-medium"
                            >
                              Cancel
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: iCAL 2-WAY SYNC (AIRBNB & BOOKING.COM) */}
        {activeTab === "ical" && (
          <div className="space-y-8">
            {/* Section A: Export Calendar Links */}
            <div className="bg-white rounded-xl border border-stone-200 p-6 shadow-sm">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xl">📤</span>
                <h3 className="font-serif text-lg font-bold text-stone-900">
                  Step 1: Export Calendar to Airbnb / Booking.com
                </h3>
              </div>
              <p className="text-xs text-stone-500 mb-6">
                Copy the iCal link for each room and paste it into the "Import Calendar" section of Airbnb or Booking.com. 
                Whenever a direct booking is made on your website, those platforms will automatically block those dates.
              </p>

              <div className="space-y-4">
                {roomsList.map((room) => {
                  const icalUrl = typeof window !== "undefined"
                    ? `${window.location.origin}/api/calendar/${room.id}.ics`
                    : `/api/calendar/${room.id}.ics`;

                  return (
                    <div
                      key={room.id}
                      className="flex flex-col md:flex-row md:items-center justify-between gap-3 p-4 bg-stone-50 rounded-lg border border-stone-200"
                    >
                      <div>
                        <h4 className="text-sm font-bold text-stone-900">{room.name}</h4>
                        <code className="text-xs text-amber-800 break-all bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                          {icalUrl}
                        </code>
                      </div>
                      <div className="flex gap-2 shrink-0">
                        <button
                          onClick={() => copyToClipboard(icalUrl)}
                          className="bg-stone-900 hover:bg-stone-800 text-white text-xs px-4 py-2 rounded font-medium transition"
                        >
                          📋 Copy Link
                        </button>
                        <a
                          href={`/api/calendar/${room.id}.ics`}
                          download
                          className="bg-stone-200 hover:bg-stone-300 text-stone-800 text-xs px-3 py-2 rounded font-medium transition"
                        >
                          ⬇️ Test Download .ics
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Section B: Active Connected Channels & Auto-Sync */}
            <div className="bg-white rounded-xl border border-stone-200 p-6 shadow-sm">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xl">⚡</span>
                    <h3 className="font-serif text-lg font-bold text-stone-900">
                      Step 2: Automated 2-Way Channel Sync
                    </h3>
                  </div>
                  <p className="text-xs text-stone-500 mt-1">
                    All connected Booking.com and Airbnb channels are automatically synced every 30 minutes via background automation.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleSyncAll}
                  disabled={syncAllLoading || channels.length === 0}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-4 py-2.5 rounded-lg text-xs uppercase tracking-wider transition disabled:opacity-50 shrink-0 flex items-center gap-2"
                >
                  {syncAllLoading ? "Syncing All Channels..." : "🔄 Sync All Channels Now"}
                </button>
              </div>

              {channels.length === 0 ? (
                <div className="bg-stone-50 border border-dashed border-stone-300 rounded-lg p-6 text-center text-xs text-stone-500">
                  No OTA channels connected yet. Add your Booking.com or Airbnb calendar URL in Step 3 below!
                </div>
              ) : (
                <div className="space-y-3">
                  {channels.map((chan) => {
                    const room = roomsList.find((r) => r.id === chan.roomId);
                    const formattedSync = chan.lastSynced
                      ? new Date(chan.lastSynced).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) +
                        ", " +
                        new Date(chan.lastSynced).toLocaleDateString()
                      : "Never";

                    return (
                      <div
                        key={chan.id}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 bg-stone-50 rounded-lg border border-stone-200 text-xs"
                      >
                        <div className="flex items-center gap-3">
                          <span
                            className={`font-bold px-2 py-1 rounded text-[11px] ${
                              chan.channelName === "Booking.com"
                                ? "bg-blue-100 text-blue-800 border border-blue-200"
                                : "bg-rose-100 text-rose-800 border border-rose-200"
                            }`}
                          >
                            {chan.channelName}
                          </span>
                          <div>
                            <span className="font-semibold text-stone-900">{room?.name || `Room ${chan.roomId}`}</span>
                            <span className="text-stone-400 block text-[10px] break-all max-w-md truncate">
                              {chan.icalUrl}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-3 shrink-0">
                          <span className="text-stone-500 text-[11px]">
                            Last synced: <strong className="text-stone-700">{formattedSync}</strong>
                          </span>
                          <button
                            type="button"
                            onClick={() => handleDeleteChannel(chan.id)}
                            className="text-rose-600 hover:text-rose-800 font-semibold px-2 py-1 hover:bg-rose-50 rounded transition"
                            title="Disconnect channel"
                          >
                            Disconnect
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Section C: Connect New Channel */}
            <div className="bg-white rounded-xl border border-stone-200 p-6 shadow-sm">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xl">📥</span>
                <h3 className="font-serif text-lg font-bold text-stone-900">
                  Step 3: Connect New Channel (Booking.com / Airbnb)
                </h3>
              </div>
              <p className="text-xs text-stone-500 mb-6">
                Paste the iCal export link from Booking.com or Airbnb here. Once connected, all current and future 
                reservations will sync automatically without manual work!
              </p>

              <form onSubmit={handleImportIcal} className="space-y-4 max-w-2xl">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs uppercase font-semibold text-stone-600 mb-1">
                      Target Room
                    </label>
                    <select
                      value={selectedRoomId}
                      onChange={(e) => setSelectedRoomId(e.target.value)}
                      className="w-full border border-stone-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-amber-500 focus:outline-none"
                    >
                      {roomsList.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs uppercase font-semibold text-stone-600 mb-1">
                      Channel Platform
                    </label>
                    <select
                      value={selectedChannel}
                      onChange={(e) => setSelectedChannel(e.target.value)}
                      className="w-full border border-stone-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-amber-500 focus:outline-none"
                    >
                      <option value="Booking.com">Booking.com</option>
                      <option value="Airbnb">Airbnb</option>
                      <option value="VRBO">VRBO</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs uppercase font-semibold text-stone-600 mb-1">
                    External iCal URL
                  </label>
                  <input
                    type="url"
                    required
                    placeholder="https://admin.booking.com/hotel/hoteladmin/ical.html?t=..."
                    value={externalIcalUrl}
                    onChange={(e) => setExternalIcalUrl(e.target.value)}
                    className="w-full border border-stone-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-amber-500 focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={syncLoading}
                  className="bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold px-6 py-2.5 rounded-lg text-xs uppercase tracking-wider transition disabled:opacity-50"
                >
                  {syncLoading ? "Connecting & Syncing..." : "Connect Channel & Sync Now"}
                </button>

                {syncFeedback && (
                  <div
                    className={`p-3 rounded-lg text-xs font-medium ${
                      syncFeedback.startsWith("Error")
                        ? "bg-rose-100 text-rose-800"
                        : "bg-emerald-100 text-emerald-800"
                    }`}
                  >
                    {syncFeedback}
                  </div>
                )}
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
