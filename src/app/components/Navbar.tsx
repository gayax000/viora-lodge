"use client";

import { useState, useEffect } from "react";

interface NavbarProps {
  onOpenBooking: () => void;
}

const navLinks = [
  { label: "Home", href: "#home" },
  { label: "Rooms", href: "#rooms" },
  { label: "About", href: "#about" },
  { label: "Gallery", href: "#gallery" },
  { label: "Contact", href: "#contact" },
];

export default function Navbar({ onOpenBooking }: NavbarProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Lock body scroll when mobile menu open
  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  return (
    <>
      {/* ── MAIN NAVBAR ── */}
      <nav
        style={{
          fontFamily: "var(--font-body)",
          transition: "all 0.4s cubic-bezier(0.16, 1, 0.3, 1)",
          backgroundColor: isScrolled
            ? "rgba(20, 22, 20, 0.96)"
            : "transparent",
          backdropFilter: isScrolled ? "blur(14px)" : "none",
          borderBottom: isScrolled
            ? "1px solid rgba(184, 151, 62, 0.22)"
            : "1px solid transparent",
          boxShadow: isScrolled
            ? "0 10px 30px rgba(0, 0, 0, 0.35)"
            : "none",
        }}
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-400 ${
          isScrolled ? "py-1.5 md:py-2" : "py-2.5 md:py-4"
        }`}
      >
        <div
          style={{ maxWidth: "1280px" }}
          className="mx-auto px-4 sm:px-6 md:px-10 lg:px-16"
        >
          <div
            className={`flex items-center justify-between transition-all duration-400 ${
              isScrolled ? "h-12 md:h-14" : "h-14 md:h-20"
            }`}
          >
            {/* Logo — Large at top, sleek compact on scroll */}
            <a href="#home" className="flex items-center shrink-0">
              <img
                src="/logo.png"
                alt="Viora Lodge"
                style={{
                  width: "auto",
                  objectFit: "contain",
                  filter: "drop-shadow(0 2px 12px rgba(0,0,0,0.6))",
                  transition: "all 0.4s cubic-bezier(0.16, 1, 0.3, 1)",
                }}
                className={`hover:scale-105 ${
                  isScrolled ? "h-9 md:h-12" : "h-11 md:h-16"
                }`}
              />
            </a>

            {/* Desktop nav links */}
            <div className="hidden md:flex items-center gap-7 lg:gap-9">
              {navLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  className="nav-link"
                  style={{
                    fontSize: "13px",
                    fontWeight: 500,
                    letterSpacing: "0.8px",
                    color: "rgba(255,255,255,0.92)",
                    transition: "color 0.3s ease",
                    textDecoration: "none",
                  }}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLAnchorElement).style.color = "var(--gold-light)";
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLAnchorElement).style.color = "rgba(255,255,255,0.92)";
                  }}
                >
                  {link.label}
                </a>
              ))}
            </div>

            {/* Desktop CTA */}
            <div className="hidden md:flex items-center gap-5">
              <a
                href="tel:+94776636606"
                style={{
                  fontSize: "12px",
                  fontWeight: 500,
                  letterSpacing: "0.5px",
                  color: isScrolled
                    ? "var(--gold-light)"
                    : "rgba(255,255,255,0.85)",
                  textDecoration: "none",
                  transition: "color 0.3s ease",
                }}
              >
                +94 77 663 6606
              </a>
              <button
                onClick={onOpenBooking}
                style={{
                  padding: "11px 26px",
                  fontSize: "11px",
                  fontWeight: 600,
                  letterSpacing: "2px",
                  textTransform: "uppercase",
                  backgroundColor: isScrolled
                    ? "var(--gold)"
                    : "rgba(255,255,255,0.15)",
                  color: isScrolled ? "var(--charcoal)" : "var(--white)",
                  border: isScrolled
                    ? "1px solid var(--gold)"
                    : "1px solid rgba(255,255,255,0.4)",
                  backdropFilter: isScrolled ? "none" : "blur(8px)",
                  cursor: "pointer",
                  transition: "all 0.3s ease",
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.backgroundColor = isScrolled
                    ? "var(--gold-dark)"
                    : "var(--gold)";
                  (e.currentTarget as HTMLButtonElement).style.color = "var(--charcoal)";
                  (e.currentTarget as HTMLButtonElement).style.borderColor = "var(--gold)";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.backgroundColor = isScrolled
                    ? "var(--gold)"
                    : "rgba(255,255,255,0.15)";
                  (e.currentTarget as HTMLButtonElement).style.color = isScrolled
                    ? "var(--charcoal)"
                    : "var(--white)";
                  (e.currentTarget as HTMLButtonElement).style.borderColor = isScrolled
                    ? "var(--gold)"
                    : "rgba(255,255,255,0.4)";
                }}
              >
                Book Now
              </button>
            </div>

            {/* Mobile hamburger */}
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="md:hidden flex flex-col justify-center items-center gap-1.5 w-10 h-10"
              aria-label="Open menu"
            >
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  style={{
                    display: "block",
                    width: "24px",
                    height: "2px",
                    backgroundColor: "var(--white)",
                    transition: "all 0.3s ease",
                  }}
                />
              ))}
            </button>
          </div>
        </div>
      </nav>

      {/* ── MOBILE DRAWER OVERLAY ── */}
      {menuOpen && (
        <div
          className="fixed inset-0 z-50"
          style={{ fontFamily: "var(--font-body)" }}
        >
          {/* Backdrop */}
          <div
            className="absolute inset-0"
            style={{ backgroundColor: "rgba(10,10,10,0.7)", backdropFilter: "blur(4px)" }}
            onClick={() => setMenuOpen(false)}
          />

          {/* Drawer */}
          <div
            className="mobile-drawer absolute right-0 top-0 h-full flex flex-col w-[280px] max-w-[85vw]"
            style={{
              backgroundColor: "var(--charcoal)",
              borderLeft: "1px solid rgba(184, 151, 62, 0.25)",
              boxShadow: "-20px 0 60px rgba(0,0,0,0.5)",
              paddingTop: "70px",
            }}
          >
            <button
              onClick={() => setMenuOpen(false)}
              className="absolute top-6 right-6"
              style={{
                fontSize: "22px",
                color: "rgba(255,255,255,0.75)",
                background: "none",
                border: "none",
                cursor: "pointer",
                lineHeight: 1,
              }}
            >
              ✕
            </button>

            {/* Logo in drawer */}
            <div
              style={{
                padding: "0 28px 24px",
                borderBottom: "1px solid rgba(255,255,255,0.1)",
              }}
            >
              <img
                src="/logo.png"
                alt="Viora Lodge"
                style={{ height: "46px", width: "auto", objectFit: "contain" }}
              />
            </div>

            {/* Nav links */}
            <div style={{ padding: "12px 0" }}>
              {navLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  style={{
                    display: "block",
                    padding: "16px 28px",
                    fontSize: "14px",
                    fontWeight: 500,
                    letterSpacing: "0.5px",
                    color: "rgba(255,255,255,0.88)",
                    textDecoration: "none",
                    borderBottom: "1px solid rgba(255,255,255,0.06)",
                    transition: "color 0.2s ease",
                  }}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLAnchorElement).style.color = "var(--gold-light)";
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLAnchorElement).style.color = "rgba(255,255,255,0.88)";
                  }}
                >
                  {link.label}
                </a>
              ))}
            </div>

            {/* Mobile Book Now */}
            <div style={{ padding: "28px 28px" }}>
              <button
                onClick={() => {
                  setMenuOpen(false);
                  onOpenBooking();
                }}
                className="btn-gold"
                style={{ width: "100%", padding: "14px 24px", fontSize: "11px", letterSpacing: "1.5px" }}
              >
                Book Your Stay
              </button>
              <a
                href="tel:+94776636606"
                style={{
                  display: "block",
                  textAlign: "center",
                  marginTop: "16px",
                  fontSize: "13px",
                  color: "var(--gold-light)",
                  textDecoration: "none",
                }}
              >
                📞 +94 77 663 6606
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
