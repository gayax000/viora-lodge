"use client";

import { useState, useEffect } from "react";

interface Room {
  id: string;
  name: string;
  price: number;
}

interface BookingModalProps {
  room: Room | null;
  onClose: () => void;
}

interface DaySetting {
  roomId: string;
  date: string;
  isClosed: boolean;
  customPrice?: number;
  minStay?: number;
}

interface ExistingBooking {
  roomId: string;
  checkIn: string;
  checkOut: string;
  status: string;
}

export default function BookingModal({ room, onClose }: BookingModalProps) {
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [specialRequests, setSpecialRequests] = useState("");
  const [loading, setLoading] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [bookingRef, setBookingRef] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  // Extranet settings & existing bookings state
  const [daySettings, setDaySettings] = useState<DaySetting[]>([]);
  const [existingBookings, setExistingBookings] = useState<ExistingBooking[]>([]);

  useEffect(() => {
    fetch("/api/calendar-settings")
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setDaySettings(data.settings || []);
          setExistingBookings(data.bookings || []);
        }
      })
      .catch(() => {});
  }, []);

  if (!room) return null;

  // ── Analyze dates for real availability and dynamic pricing ──
  const analyzeDates = () => {
    if (!checkIn || !checkOut || !room) {
      return { nights: 0, totalPrice: 0, isUnavailable: false, unavailableReason: "", hasCustomRate: false };
    }

    const start = new Date(checkIn);
    const end = new Date(checkOut);
    if (end <= start) {
      return { nights: 0, totalPrice: 0, isUnavailable: true, unavailableReason: "Check-out date must be after Check-in date.", hasCustomRate: false };
    }

    let nightsCount = 0;
    let total = 0;
    let blocked = false;
    let blockedReason = "";
    let hasCustomRate = false;

    for (let d = new Date(start); d < end; d.setDate(d.getDate() + 1)) {
      nightsCount++;
      const dateStr = d.toISOString().split("T")[0];

      const setting = daySettings.find((s) => s.roomId === room.id && s.date === dateStr);
      if (setting && setting.isClosed) {
        blocked = true;
        blockedReason = `Room is closed for bookings on ${dateStr}.`;
        break;
      }

      const isBooked = existingBookings.some(
        (b) => b.roomId === room.id && b.status !== "Cancelled" && dateStr >= b.checkIn && dateStr < b.checkOut
      );
      if (isBooked) {
        blocked = true;
        blockedReason = `Room is already booked on ${dateStr}.`;
        break;
      }

      if (nightsCount === 1 && setting && setting.minStay && setting.minStay > 1) {
        const totalStayDays = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
        if (totalStayDays < setting.minStay) {
          blocked = true;
          blockedReason = `Minimum stay requirement for this period is ${setting.minStay} nights.`;
          break;
        }
      }

      const nightRate = setting?.customPrice !== undefined ? setting.customPrice : room.price;
      if (setting?.customPrice !== undefined && setting.customPrice !== room.price) {
        hasCustomRate = true;
      }
      total += nightRate;
    }

    return { nights: nightsCount, totalPrice: total, isUnavailable: blocked, unavailableReason: blockedReason, hasCustomRate };
  };

  const { nights, totalPrice, isUnavailable, unavailableReason, hasCustomRate } = analyzeDates();

  const handleBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (nights <= 0) {
      setErrorMsg("Check-out date must be after Check-in date.");
      return;
    }
    if (isUnavailable) {
      setErrorMsg(unavailableReason || "Selected dates are unavailable for this room.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          guestName: name,
          email,
          phone,
          roomId: room.id,
          roomName: room.name,
          checkIn,
          checkOut,
          totalPrice,
          specialRequests,
        }),
      });

      const data = await response.json();

      if (data.success && data.booking) {
        setBookingRef(data.booking.id);
        setConfirmed(true);
      } else {
        setErrorMsg(data.error || "Failed to process reservation.");
      }
    } catch {
      setErrorMsg("Network error occurred. Please check your connection.");
    } finally {
      setLoading(false);
    }
  };

  /* ─── Shared input style ─── */
  const inputStyle: React.CSSProperties = {
    width: "100%",
    border: "1px solid #e0d9d0",
    backgroundColor: "#faf8f5",
    padding: "11px 14px",
    fontSize: "13px",
    fontFamily: "var(--font-body)",
    color: "var(--charcoal)",
    outline: "none",
    transition: "border-color 0.2s",
    boxSizing: "border-box",
  };

  const labelStyle: React.CSSProperties = {
    display: "block",
    fontSize: "10px",
    fontWeight: 700,
    letterSpacing: "1.5px",
    textTransform: "uppercase",
    color: "var(--warm-gray)",
    marginBottom: "6px",
    fontFamily: "var(--font-body)",
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 60,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "rgba(28,28,28,0.75)",
        backdropFilter: "blur(6px)",
        padding: "16px",
        fontFamily: "var(--font-body)",
      }}
    >
      <div
        style={{
          backgroundColor: "var(--white)",
          maxWidth: "480px",
          width: "100%",
          maxHeight: "90vh",
          overflowY: "auto",
          position: "relative",
          boxShadow: "0 24px 80px rgba(0,0,0,0.3)",
        }}
        className="scrollbar-none"
      >
        {/* Close button */}
        <button
          onClick={onClose}
          style={{
            position: "absolute",
            top: "16px",
            right: "16px",
            width: "32px",
            height: "32px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "var(--beige)",
            border: "none",
            cursor: "pointer",
            fontSize: "16px",
            color: "var(--warm-gray)",
            zIndex: 10,
          }}
        >
          ✕
        </button>

        {!confirmed ? (
          /* ─── BOOKING FORM ─── */
          <div style={{ padding: "40px 36px 36px" }}>
            {/* Modal header */}
            <span
              style={{
                display: "block",
                fontSize: "10px",
                fontWeight: 700,
                letterSpacing: "2.5px",
                textTransform: "uppercase",
                color: "var(--gold)",
                marginBottom: "10px",
              }}
            >
              Direct Reservation
            </span>
            <h2
              style={{
                fontFamily: "var(--font-heading)",
                fontSize: "24px",
                fontWeight: 500,
                color: "var(--charcoal)",
                lineHeight: 1.2,
                marginBottom: "6px",
              }}
            >
              {room.name}
            </h2>
            <p
              style={{
                fontSize: "13px",
                color: "var(--warm-gray)",
                marginBottom: "28px",
              }}
            >
              Rs. {room.price.toLocaleString()} per night &nbsp;·&nbsp;
              ${Math.round(room.price / 300)} USD &nbsp;·&nbsp; Pay on Arrival
            </p>

            {/* Error */}
            {errorMsg && (
              <div
                style={{
                  backgroundColor: "#fef2f2",
                  border: "1px solid #fecaca",
                  color: "#b91c1c",
                  padding: "12px 14px",
                  fontSize: "12px",
                  marginBottom: "20px",
                  lineHeight: 1.5,
                }}
              >
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleBooking} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              {/* Dates row */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                <div>
                  <label style={labelStyle}>Check-in</label>
                  <input
                    type="date"
                    required
                    value={checkIn}
                    onChange={(e) => setCheckIn(e.target.value)}
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label style={labelStyle}>Check-out</label>
                  <input
                    type="date"
                    required
                    value={checkOut}
                    onChange={(e) => setCheckOut(e.target.value)}
                    style={inputStyle}
                  />
                </div>
              </div>

              {/* Availability / Price preview */}
              {isUnavailable && unavailableReason && (
                <div
                  style={{
                    backgroundColor: "#fff5f5",
                    border: "1px solid #fed7d7",
                    padding: "12px 14px",
                    fontSize: "12px",
                    color: "#c53030",
                    lineHeight: 1.5,
                  }}
                >
                  ⚠ {unavailableReason}
                </div>
              )}

              {nights > 0 && !isUnavailable && (
                <div
                  style={{
                    backgroundColor: "var(--beige)",
                    border: "1px solid var(--beige-dark)",
                    padding: "14px 16px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    fontSize: "13px",
                  }}
                >
                  <div>
                    <span style={{ fontWeight: 600, color: "var(--charcoal)" }}>
                      {nights} night{nights !== 1 ? "s" : ""}
                    </span>
                    {hasCustomRate && (
                      <span
                        style={{
                          display: "block",
                          fontSize: "10px",
                          color: "var(--gold-dark)",
                          fontWeight: 600,
                          marginTop: "2px",
                        }}
                      >
                        ⚡ Seasonal rate applied
                      </span>
                    )}
                  </div>
                  <span
                    style={{
                      fontFamily: "var(--font-heading)",
                      fontSize: "18px",
                      fontWeight: 600,
                      color: "var(--charcoal)",
                    }}
                  >
                    Rs. {totalPrice.toLocaleString()}
                    <span style={{ fontSize: "12px", fontFamily: "var(--font-body)", color: "var(--warm-gray)", fontWeight: 400 }}>
                      {" "}total
                    </span>
                  </span>
                </div>
              )}

              {/* Full name */}
              <div>
                <label style={labelStyle}>Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Kasun Perera"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  style={inputStyle}
                />
              </div>

              {/* Email & Phone */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                <div>
                  <label style={labelStyle}>Email</label>
                  <input
                    type="email"
                    required
                    placeholder="you@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label style={labelStyle}>WhatsApp / Phone</label>
                  <input
                    type="tel"
                    required
                    placeholder="+94 77 123 4567"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    style={inputStyle}
                  />
                </div>
              </div>

              {/* Special requests */}
              <div>
                <label style={labelStyle}>Special Requests (Optional)</label>
                <textarea
                  rows={2}
                  placeholder="e.g. Early check-in, dietary requirements, honeymoon setup..."
                  value={specialRequests}
                  onChange={(e) => setSpecialRequests(e.target.value)}
                  style={{ ...inputStyle, resize: "none", lineHeight: 1.6 }}
                />
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading || isUnavailable || nights <= 0}
                className="btn-primary"
                style={{
                  width: "100%",
                  padding: "15px",
                  fontSize: "11px",
                  letterSpacing: "2px",
                  marginTop: "4px",
                  opacity: loading || isUnavailable || nights <= 0 ? 0.5 : 1,
                  cursor: loading || isUnavailable || nights <= 0 ? "not-allowed" : "pointer",
                }}
              >
                {loading
                  ? "Confirming Reservation..."
                  : isUnavailable
                  ? "Selected Dates Unavailable"
                  : "Confirm Booking — Pay at Hotel"}
              </button>

              <p
                style={{
                  textAlign: "center",
                  fontSize: "10px",
                  color: "var(--warm-gray-light)",
                  letterSpacing: "0.3px",
                }}
              >
                No payment now · Free cancellation · Best rate guaranteed
              </p>
            </form>
          </div>
        ) : (
          /* ─── CONFIRMATION SCREEN ─── */
          <div style={{ padding: "48px 36px", textAlign: "center" }}>
            {/* Success icon */}
            <div
              style={{
                width: "56px",
                height: "56px",
                backgroundColor: "#f0fdf4",
                border: "1px solid #bbf7d0",
                borderRadius: "50%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                margin: "0 auto 20px",
                fontSize: "22px",
              }}
            >
              ✓
            </div>

            <span
              style={{
                display: "block",
                fontSize: "10px",
                fontWeight: 700,
                letterSpacing: "2px",
                textTransform: "uppercase",
                color: "#16a34a",
                marginBottom: "10px",
              }}
            >
              Reservation Saved
            </span>
            <h3
              style={{
                fontFamily: "var(--font-heading)",
                fontSize: "26px",
                fontWeight: 500,
                color: "var(--charcoal)",
                marginBottom: "8px",
              }}
            >
              Booking Confirmed!
            </h3>
            <p style={{ fontSize: "13px", color: "var(--warm-gray)", marginBottom: "28px" }}>
              Thank you, <strong style={{ color: "var(--charcoal)" }}>{name}</strong>.
              Your reservation has been saved in our system.
            </p>

            {/* Booking summary card */}
            <div
              style={{
                backgroundColor: "var(--beige)",
                border: "1px solid var(--beige-dark)",
                padding: "20px 20px",
                textAlign: "left",
                marginBottom: "20px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  paddingBottom: "12px",
                  borderBottom: "1px solid var(--beige-dark)",
                  marginBottom: "12px",
                }}
              >
                <span style={{ fontSize: "11px", fontWeight: 600, letterSpacing: "1px", color: "var(--warm-gray)", textTransform: "uppercase" }}>
                  Booking Reference
                </span>
                <span
                  style={{
                    fontFamily: "var(--font-heading)",
                    fontSize: "14px",
                    fontWeight: 600,
                    color: "var(--gold-dark)",
                    backgroundColor: "var(--white)",
                    padding: "4px 10px",
                    border: "1px solid var(--beige-dark)",
                    letterSpacing: "1px",
                  }}
                >
                  {bookingRef}
                </span>
              </div>
              {[
                { label: "Room", value: room.name },
                { label: "Dates", value: `${checkIn} → ${checkOut} (${nights} night${nights !== 1 ? "s" : ""})` },
                { label: "Total at Check-in", value: `Rs. ${totalPrice.toLocaleString()} / $${Math.round(totalPrice / 300)} USD` },
                { label: "Payment", value: "Pay on Arrival (Cash / Card)" },
              ].map(({ label, value }) => (
                <div
                  key={label}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: "12px",
                    marginBottom: "8px",
                    gap: "16px",
                  }}
                >
                  <span style={{ color: "var(--warm-gray)", flexShrink: 0 }}>{label}:</span>
                  <span style={{ color: "var(--charcoal)", fontWeight: 500, textAlign: "right" }}>{value}</span>
                </div>
              ))}
            </div>

            {/* WhatsApp CTA */}
            <div
              style={{
                backgroundColor: "#f0fdf4",
                border: "1px solid #bbf7d0",
                padding: "16px 18px",
                marginBottom: "14px",
                textAlign: "left",
              }}
            >
              <p
                style={{
                  fontSize: "12px",
                  color: "#15803d",
                  fontWeight: 600,
                  marginBottom: "6px",
                }}
              >
                📱 Send Confirmation to Hotel
              </p>
              <p style={{ fontSize: "11px", color: "#166534", lineHeight: 1.6, marginBottom: "12px" }}>
                Click below to send your booking reference directly to Viora Lodge via WhatsApp{" "}
                <strong>(077 663 6606)</strong> for immediate confirmation.
              </p>
              <a
                href={`https://wa.me/94776636606?text=${encodeURIComponent(
                  `🛎️ *NEW BOOKING — VIORA LODGE*\n━━━━━━━━━━━━━━━━━━━\n📋 *Ref:* ${bookingRef}\n🏠 *Room:* ${room.name}\n👤 *Guest:* ${name}\n📞 *Phone:* ${phone}\n✉️ *Email:* ${email}\n📅 *Dates:* ${checkIn} → ${checkOut} (${nights} nights)\n💵 *Total:* Rs. ${totalPrice.toLocaleString()} / $${Math.round(totalPrice / 300)} USD (Pay on Arrival)\n${specialRequests ? `📝 *Requests:* ${specialRequests}\n` : ``}━━━━━━━━━━━━━━━━━━━\nHello Viora Lodge, please confirm my reservation. Thank you!`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-gold"
                style={{ width: "100%", padding: "13px", fontSize: "11px", letterSpacing: "1.5px" }}
              >
                💬 Open WhatsApp & Send Details
              </a>
            </div>

            <button
              onClick={onClose}
              className="btn-outline"
              style={{ width: "100%", padding: "12px", fontSize: "11px", letterSpacing: "1.5px" }}
            >
              Close
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
