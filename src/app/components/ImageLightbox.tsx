"use client";

import { useState, useEffect } from "react";

interface ImageLightboxProps {
  isOpen: boolean;
  onClose: () => void;
  images: string[];
  title: string;
}

export default function ImageLightbox({
  isOpen,
  onClose,
  images,
  title,
}: ImageLightboxProps) {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    setCurrentIndex(0);
  }, [images]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") setCurrentIndex((p) => (p + 1) % images.length);
      if (e.key === "ArrowLeft") setCurrentIndex((p) => (p - 1 + images.length) % images.length);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, images.length, onClose]);

  if (!isOpen || images.length === 0) return null;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 70,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "rgba(10,10,10,0.97)",
        backdropFilter: "blur(12px)",
        padding: "16px",
        fontFamily: "var(--font-body)",
      }}
    >
      {/* ── Close ── */}
      <button
        onClick={onClose}
        style={{
          position: "absolute",
          zIndex: 10,
          width: "40px",
          height: "40px",
          backgroundColor: "rgba(255,255,255,0.08)",
          border: "1px solid rgba(255,255,255,0.12)",
          color: "rgba(255,255,255,0.8)",
          fontSize: "18px",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transition: "background-color 0.2s",
        }}
        className="top-3 right-3 sm:top-5 sm:right-5"
        onMouseEnter={(e) => {
          (e.currentTarget as HTMLButtonElement).style.backgroundColor = "rgba(255,255,255,0.15)";
        }}
        onMouseLeave={(e) => {
          (e.currentTarget as HTMLButtonElement).style.backgroundColor = "rgba(255,255,255,0.08)";
        }}
      >
        ✕
      </button>

      {/* ── Main container ── */}
      <div
        style={{
          maxWidth: "1000px",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "16px",
        }}
      >
        {/* Title + counter */}
        <div
          style={{
            width: "100%",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
          className="px-1 pr-12 sm:pr-1"
        >
          <span
            style={{
              fontFamily: "var(--font-heading)",
              fontSize: "16px",
              fontWeight: 500,
              color: "var(--gold-light)",
              letterSpacing: "0.3px",
            }}
          >
            {title}
          </span>
          <span
            style={{
              fontSize: "11px",
              fontWeight: 600,
              letterSpacing: "1px",
              textTransform: "uppercase",
              color: "rgba(255,255,255,0.35)",
            }}
          >
            {currentIndex + 1} / {images.length}
          </span>
        </div>

        {/* ── Image stage ── */}
        <div
          style={{
            position: "relative",
            width: "100%",
            height: "clamp(300px, 68vh, 680px)",
            backgroundColor: "rgba(255,255,255,0.03)",
            border: "1px solid rgba(255,255,255,0.06)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            overflow: "hidden",
          }}
        >
          {/* Ambient blur background */}
          <img
            src={images[currentIndex]}
            alt=""
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
              filter: "blur(40px)",
              opacity: 0.12,
              transform: "scale(1.1)",
              pointerEvents: "none",
            }}
          />

          {/* Main image */}
          <img
            src={images[currentIndex]}
            alt={`${title} — Photo ${currentIndex + 1}`}
            style={{
              position: "relative",
              zIndex: 2,
              maxHeight: "100%",
              maxWidth: "100%",
              width: "auto",
              height: "auto",
              objectFit: "contain",
              display: "block",
              transition: "opacity 0.25s ease",
            }}
          />

          {/* Prev / Next */}
          {images.length > 1 && (
            <>
              <button
                onClick={() => setCurrentIndex((p) => (p - 1 + images.length) % images.length)}
                style={{
                  position: "absolute",
                  left: "12px",
                  zIndex: 10,
                  width: "44px",
                  height: "44px",
                  backgroundColor: "rgba(0,0,0,0.6)",
                  border: "1px solid rgba(255,255,255,0.12)",
                  color: "rgba(255,255,255,0.85)",
                  fontSize: "20px",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  transition: "background-color 0.2s",
                  backdropFilter: "blur(4px)",
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.backgroundColor = "rgba(184,151,62,0.5)";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.backgroundColor = "rgba(0,0,0,0.6)";
                }}
              >
                ‹
              </button>
              <button
                onClick={() => setCurrentIndex((p) => (p + 1) % images.length)}
                style={{
                  position: "absolute",
                  right: "12px",
                  zIndex: 10,
                  width: "44px",
                  height: "44px",
                  backgroundColor: "rgba(0,0,0,0.6)",
                  border: "1px solid rgba(255,255,255,0.12)",
                  color: "rgba(255,255,255,0.85)",
                  fontSize: "20px",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  transition: "background-color 0.2s",
                  backdropFilter: "blur(4px)",
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.backgroundColor = "rgba(184,151,62,0.5)";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.backgroundColor = "rgba(0,0,0,0.6)";
                }}
              >
                ›
              </button>
            </>
          )}
        </div>

        {/* ── Thumbnail strip ── */}
        {images.length > 1 && (
          <div
            className="scrollbar-none"
            style={{
              display: "flex",
              gap: "6px",
              overflowX: "auto",
              maxWidth: "100%",
              padding: "2px 4px",
            }}
          >
            {images.map((img, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentIndex(idx)}
                style={{
                  flexShrink: 0,
                  width: "60px",
                  height: "44px",
                  overflow: "hidden",
                  border: currentIndex === idx
                    ? "2px solid var(--gold)"
                    : "2px solid rgba(255,255,255,0.08)",
                  opacity: currentIndex === idx ? 1 : 0.45,
                  cursor: "pointer",
                  transition: "opacity 0.2s, border-color 0.2s",
                  background: "none",
                  padding: 0,
                }}
              >
                <img
                  src={img}
                  alt={`Thumbnail ${idx + 1}`}
                  style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                />
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
