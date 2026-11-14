"use client";

interface FloatingActionsProps {
  isScrolled: boolean;
  onOpenBooking: () => void;
}

export default function FloatingActions({
  isScrolled,
  onOpenBooking,
}: FloatingActionsProps) {
  const whatsappNumber = "94776636606";
  const whatsappMessage = encodeURIComponent(
    "Hello Viora Lodge! I would like to inquire about room availability and rates."
  );

  return (
    <>
      {/* ── FLOATING ACTIONS (bottom right) ── */}
      <div
        style={{
          position: "fixed",
          bottom: "28px",
          right: "24px",
          zIndex: 40,
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-end",
          gap: "10px",
          fontFamily: "var(--font-body)",
        }}
      >
        {/* WhatsApp */}
        <a
          href={`https://wa.me/${whatsappNumber}?text=${whatsappMessage}`}
          target="_blank"
          rel="noopener noreferrer"
          title="Chat on WhatsApp"
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            backgroundColor: "#16a34a",
            color: "#ffffff",
            padding: "10px 16px",
            fontSize: "11px",
            fontWeight: 600,
            letterSpacing: "0.8px",
            textDecoration: "none",
            boxShadow: "0 4px 20px rgba(22,163,74,0.35)",
            transition: "background-color 0.2s, transform 0.2s",
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLAnchorElement).style.backgroundColor = "#15803d";
            (e.currentTarget as HTMLAnchorElement).style.transform = "translateY(-1px)";
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLAnchorElement).style.backgroundColor = "#16a34a";
            (e.currentTarget as HTMLAnchorElement).style.transform = "translateY(0)";
          }}
        >
          {/* Live pulse */}
          <span style={{ position: "relative", display: "flex", width: "8px", height: "8px" }}>
            <span
              style={{
                position: "absolute",
                inset: 0,
                borderRadius: "50%",
                backgroundColor: "rgba(255,255,255,0.5)",
                animation: "ping 1.4s cubic-bezier(0,0,0.2,1) infinite",
              }}
            />
            <span
              style={{
                position: "relative",
                width: "8px",
                height: "8px",
                borderRadius: "50%",
                backgroundColor: "var(--white)",
              }}
            />
          </span>
          <span className="hidden sm:inline">WhatsApp</span>
          <span>💬</span>
        </a>

        {/* Phone (desktop only) */}
        <a
          href="tel:+94776636606"
          title="Call Viora Lodge"
          className="hidden sm:flex"
          style={{
            width: "40px",
            height: "40px",
            backgroundColor: "rgba(28,28,28,0.9)",
            border: "1px solid rgba(255,255,255,0.1)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "var(--gold-light)",
            textDecoration: "none",
            fontSize: "16px",
            backdropFilter: "blur(6px)",
            transition: "background-color 0.2s",
            boxShadow: "0 4px 16px rgba(0,0,0,0.25)",
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLAnchorElement).style.backgroundColor = "var(--gold)";
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLAnchorElement).style.backgroundColor = "rgba(28,28,28,0.9)";
          }}
        >
          📞
        </a>
      </div>

      {/* ── MOBILE STICKY BOOKING BAR ── */}
      <div
        style={{
          position: "fixed",
          bottom: 0,
          left: 0,
          right: 0,
          zIndex: 40,
          fontFamily: "var(--font-body)",
          backgroundColor: "rgba(28,28,28,0.97)",
          backdropFilter: "blur(12px)",
          borderTop: "1px solid rgba(255,255,255,0.08)",
          padding: "12px 20px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          transition: "transform 0.4s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.4s",
          transform: isScrolled ? "translateY(0)" : "translateY(100%)",
          opacity: isScrolled ? 1 : 0,
          pointerEvents: isScrolled ? "auto" : "none",
        }}
        className="md:hidden"
      >
        <div>
          <span
            style={{
              display: "block",
              fontSize: "9px",
              fontWeight: 600,
              letterSpacing: "1.5px",
              textTransform: "uppercase",
              color: "rgba(255,255,255,0.4)",
              marginBottom: "2px",
            }}
          >
            Viora Lodge
          </span>
          <span
            style={{
              fontSize: "13px",
              fontWeight: 600,
              color: "var(--white)",
            }}
          >
            From{" "}
            <span
              style={{
                fontFamily: "var(--font-heading)",
                color: "var(--gold-light)",
              }}
            >
              Rs. 12,000
            </span>
            <span style={{ fontSize: "10px", color: "rgba(255,255,255,0.4)", marginLeft: "4px" }}>
              / night
            </span>
          </span>
        </div>
        <button
          onClick={onOpenBooking}
          className="btn-gold"
          style={{ padding: "11px 20px", fontSize: "10px", letterSpacing: "1.5px" }}
        >
          Book Stay
        </button>
      </div>

      {/* Ping animation */}
      <style>{`
        @keyframes ping {
          75%, 100% { transform: scale(2); opacity: 0; }
        }
      `}</style>
    </>
  );
}
