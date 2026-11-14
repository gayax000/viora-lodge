"use client";

import { useState } from "react";

interface Room {
  id: string;
  name: string;
  price: number; // LKR
  images: string[];
  capacity: string;
  beds: string;
  view: string;
  description: string;
  highlights: string[];
}

interface RoomCardProps {
  room: Room;
  onOpenGallery: (room: Room) => void;
  onSelectBooking: (room: Room) => void;
}

export default function RoomCard({
  room,
  onOpenGallery,
  onSelectBooking,
}: RoomCardProps) {
  const [selectedImg, setSelectedImg] = useState(0);
  const usdPrice = Math.round(room.price / 300);

  return (
    <div
      className="room-card"
      style={{ fontFamily: "var(--font-body)" }}
    >
      {/* ── PHOTO SECTION ── */}
      <div
        className="img-zoom relative cursor-pointer"
        style={{ aspectRatio: "4/3", backgroundColor: "var(--beige)" }}
        onClick={() => onOpenGallery(room)}
      >
        <img
          src={room.images[selectedImg]}
          alt={room.name}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            display: "block",
          }}
        />

        {/* Price badge */}
        <div
          style={{
            position: "absolute",
            top: "16px",
            left: "16px",
            backgroundColor: "rgba(28,28,28,0.88)",
            backdropFilter: "blur(8px)",
            color: "var(--gold-light)",
            padding: "8px 16px",
            fontFamily: "var(--font-heading)",
          }}
        >
          <span style={{ fontSize: "18px", fontWeight: 600 }}>
            Rs. {room.price.toLocaleString()}
          </span>
          <span
            style={{
              display: "block",
              fontSize: "10px",
              fontFamily: "var(--font-body)",
              fontWeight: 400,
              color: "rgba(255,255,255,0.6)",
              letterSpacing: "1px",
              marginTop: "1px",
            }}
          >
            ≈ ${usdPrice} USD / night
          </span>
        </div>

        {/* Gallery hint overlay */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundColor: "rgba(28,28,28,0)",
            transition: "background-color 0.4s ease",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
          className="gallery-hint"
        >
          <span
            style={{
              backgroundColor: "rgba(28,28,28,0.75)",
              backdropFilter: "blur(6px)",
              color: "var(--white)",
              padding: "8px 20px",
              fontSize: "11px",
              fontWeight: 600,
              letterSpacing: "1.5px",
              textTransform: "uppercase",
              border: "1px solid rgba(255,255,255,0.2)",
              opacity: 0,
              transition: "opacity 0.3s ease",
            }}
            className="gallery-hint-text"
          >
            View Gallery ({room.images.length} photos)
          </span>
        </div>

        {/* Photo count indicator */}
        <div
          style={{
            position: "absolute",
            bottom: "14px",
            right: "14px",
            backgroundColor: "rgba(28,28,28,0.65)",
            backdropFilter: "blur(4px)",
            color: "rgba(255,255,255,0.8)",
            padding: "4px 10px",
            fontSize: "10px",
            letterSpacing: "0.5px",
          }}
        >
          {selectedImg + 1} / {room.images.length}
        </div>
      </div>

      {/* Thumbnail strip */}
      {room.images.length > 1 && (
        <div
          className="scrollbar-none"
          style={{
            display: "flex",
            gap: "4px",
            padding: "6px",
            backgroundColor: "var(--beige)",
            overflowX: "auto",
          }}
        >
          {room.images.slice(0, 6).map((img, idx) => (
            <button
              key={idx}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setSelectedImg(idx);
              }}
              style={{
                flexShrink: 0,
                width: "52px",
                height: "40px",
                overflow: "hidden",
                border:
                  selectedImg === idx
                    ? "2px solid var(--gold)"
                    : "2px solid transparent",
                opacity: selectedImg === idx ? 1 : 0.6,
                cursor: "pointer",
                transition: "opacity 0.2s ease, border-color 0.2s ease",
                background: "none",
                padding: 0,
              }}
            >
              <img
                src={img}
                alt={`View ${idx + 1}`}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  display: "block",
                }}
              />
            </button>
          ))}
        </div>
      )}

      {/* ── ROOM INFO ── */}
      <div style={{ padding: "28px 28px 20px" }}>
        {/* Room name */}
        <h3
          style={{
            fontFamily: "var(--font-heading)",
            fontSize: "22px",
            fontWeight: 500,
            color: "var(--charcoal)",
            marginBottom: "10px",
            lineHeight: 1.3,
          }}
        >
          {room.name}
        </h3>

        {/* Description */}
        <p
          style={{
            fontSize: "14px",
            color: "var(--warm-gray)",
            lineHeight: 1.75,
            marginBottom: "20px",
          }}
        >
          {room.description}
        </p>

        {/* Highlights */}
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "6px",
            marginBottom: "20px",
          }}
        >
          {room.highlights.map((h) => (
            <span
              key={h}
              style={{
                padding: "4px 10px",
                backgroundColor: "var(--beige)",
                color: "var(--warm-gray)",
                fontSize: "10px",
                fontWeight: 600,
                letterSpacing: "0.8px",
                textTransform: "uppercase",
                border: "1px solid var(--beige-dark)",
              }}
            >
              {h}
            </span>
          ))}
        </div>

        {/* Key specs */}
        <div
          style={{
            borderTop: "1px solid var(--beige-dark)",
            borderBottom: "1px solid var(--beige-dark)",
            padding: "16px 0",
            marginBottom: "24px",
            display: "grid",
            gap: "10px",
          }}
        >
          {[
            { icon: "👥", label: "Capacity", value: room.capacity },
            { icon: "🛏️", label: "Bedding", value: room.beds },
            { icon: "🌄", label: "View", value: room.view },
            { icon: "🚿", label: "Bathroom", value: "Modern en-suite · 24/7 Hot Water" },
          ].map(({ icon, label, value }) => (
            <div
              key={label}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
                fontSize: "12px",
              }}
            >
              <span style={{ fontSize: "14px" }}>{icon}</span>
              <span style={{ color: "var(--charcoal)", fontWeight: 600 }}>
                {label}:
              </span>
              <span style={{ color: "var(--warm-gray)" }}>{value}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ── ACTION BUTTONS ── */}
      <div
        style={{
          padding: "0 28px 28px",
          display: "grid",
          gridTemplateColumns: "1fr 1.4fr",
          gap: "10px",
        }}
      >
        <button
          type="button"
          onClick={() => onOpenGallery(room)}
          className="btn-outline"
          style={{ padding: "12px 16px", fontSize: "11px", letterSpacing: "1.5px" }}
        >
          View Gallery
        </button>
        <button
          type="button"
          onClick={() => onSelectBooking(room)}
          className="btn-primary"
          style={{ padding: "12px 16px", fontSize: "11px", letterSpacing: "1.5px" }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLButtonElement).style.backgroundColor = "var(--gold)";
            (e.currentTarget as HTMLButtonElement).style.borderColor = "var(--gold)";
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLButtonElement).style.backgroundColor = "var(--charcoal)";
            (e.currentTarget as HTMLButtonElement).style.borderColor = "var(--charcoal)";
          }}
        >
          Book This Room
        </button>
      </div>
    </div>
  );
}
