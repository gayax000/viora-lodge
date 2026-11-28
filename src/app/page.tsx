"use client";

import { useState, useEffect, useCallback } from "react";
import Navbar from "./components/Navbar";
import RoomCard from "./components/RoomCard";
import BookingModal from "./components/BookingModal";
import ImageLightbox from "./components/ImageLightbox";
import FloatingActions from "./components/FloatingActions";

/* ── Types ── */
interface Room {
  id: string;
  name: string;
  price: number;
  images: string[];
  capacity: string;
  beds: string;
  view: string;
  description: string;
  highlights: string[];
}

/* ── Room Data ── */
const rooms: Room[] = [
  {
    id: "1",
    name: "Quadruple Family Suite",
    price: 16000,
    capacity: "Up to 4 Guests",
    beds: "2 Large Double Beds",
    view: "Lush Tea Hills & Nature View",
    description:
      "A spacious boutique suite featuring an authentic rustic stone wall, private dining space, and a modern en-suite bathroom. Perfect for families or groups seeking a memorable hill country retreat.",
    highlights: ["Stone Wall Feature", "Private Dining", "Mountain View", "Hot Water En-Suite"],
    images: [
      "/rooms/family/family-stone-wall.jpg",
      "/rooms/family/family-bed-window.jpg",
      "/rooms/family/family-window-view.jpg",
      "/rooms/family/family-dining.jpg",
      "/rooms/family/family-vanity.jpg",
      "/rooms/family/family-bathroom.jpg",
    ],
  },
  {
    id: "2",
    name: "Deluxe Triple Room with Balcony",
    price: 12000,
    capacity: "Up to 3 Guests",
    beds: "1 Double Bed + 1 Daybed",
    view: "Private Balcony — Tea Garden View",
    description:
      "A sunlit mountain room with a private balcony overlooking rolling tea plantations. Features handcrafted teak furniture, a cozy lounge corner, and a modern en-suite shower.",
    highlights: ["Private Balcony", "Tea Garden Views", "Teak Furniture", "Lounge Corner"],
    images: [
      "/rooms/triple/triple-bed-main.jpg",
      "/rooms/triple/triple-balcony-view.jpg",
      "/rooms/triple/triple-balcony-doors-sunlit.jpg",
      "/rooms/triple/triple-guitar-balcony.jpg",
      "/rooms/triple/triple-daybed.jpg",
      "/rooms/triple/triple-bed-angle.jpg",
      "/rooms/triple/triple-dining.jpg",
      "/rooms/triple/triple-bathroom.jpg",
    ],
  },
];

/* ── Amenities ── */
const amenities = [
  {
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M8 3L4 7l4 4M16 3l4 4-4 4M12 21V3" />
        <path d="M3 12h18" />
      </svg>
    ),
    label: "Mountain Views",
  },
  {
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M18 8h1a4 4 0 010 8h-1M2 8h16v9a4 4 0 01-4 4H6a4 4 0 01-4-4V8z" />
        <line x1="6" y1="1" x2="6" y2="4" />
        <line x1="10" y1="1" x2="10" y2="4" />
        <line x1="14" y1="1" x2="14" y2="4" />
      </svg>
    ),
    label: "Home-Cooked Breakfast",
  },
  {
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 12H2v8h20v-8h-2M4 12V6a8 8 0 0116 0v6M4 12h16" />
        <circle cx="12" cy="16" r="1.5" />
      </svg>
    ),
    label: "Hot Water Bathrooms",
  },
  {
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M5 12.55a11 11 0 0114.08 0M1.42 9a16 16 0 0121.16 0M8.53 16.11a6 6 0 016.95 0M12 20h.01" />
      </svg>
    ),
    label: "Free Wi-Fi",
  },
  {
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="18" height="18" rx="2" />
        <path d="M3 9h18M9 21V9" />
      </svg>
    ),
    label: "Private Balconies",
  },
  {
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z" />
      </svg>
    ),
    label: "Warm Hospitality",
  },
  {
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" />
        <line x1="4" y1="22" x2="4" y2="15" />
      </svg>
    ),
    label: "Tea Estate Surroundings",
  },
  {
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <path d="M2 12h20M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z" />
      </svg>
    ),
    label: "Common Terrace",
  },
  {
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
        <rect x="1" y="3" width="15" height="13" rx="1" />
        <path d="M16 8h4l3 3v5h-7V8zM5.5 21a1.5 1.5 0 100-3 1.5 1.5 0 000 3zM18.5 21a1.5 1.5 0 100-3 1.5 1.5 0 000 3z" />
      </svg>
    ),
    label: "Secure Parking",
  },
];

/* ── 5 Curated Showcase Images (Photo 1 = Guitar & Balcony) ── */
const showcaseImages = [
  {
    src: "/rooms/triple/triple-guitar-balcony.jpg",
    alt: "Acoustic Lounge, Guitar & Mountain Balcony View",
    tag: "Acoustic Lounge & Balcony",
    subtitle: "Artistic hill-country comfort & acoustic guitar",
  },
  {
    src: "/rooms/family/family-window-view.jpg",
    alt: "Nature View Corner Window",
    tag: "Nature View Window",
  },
  {
    src: "/rooms/triple/triple-dining.jpg",
    alt: "Sunlit Mountain Dining Space",
    tag: "Mountain Dining Corner",
  },
  {
    src: "/rooms/triple/triple-bathroom.jpg",
    alt: "Modern En-Suite Bathroom with Hot Water",
    tag: "Modern Bathroom",
  },
  {
    src: "/rooms/family/family-dining.jpg",
    alt: "Private Teak Dining Area",
    tag: "Private Dining Space",
  },
];

/* ── All 14 Photos for Lightbox View (4 swapped with 14) ── */
const allGalleryImages = [
  "/rooms/triple/triple-guitar-balcony.jpg", // 1 (New uploaded guitar image)
  "/rooms/triple/triple-balcony-view.jpg",   // 2
  "/rooms/family/family-stone-wall.jpg",    // 3
  "/rooms/triple/triple-bathroom.jpg",       // 4 (Swapped with 14)
  "/rooms/family/family-dining.jpg",        // 5
  "/rooms/triple/triple-bed-main.jpg",       // 6
  "/rooms/family/family-window-view.jpg",   // 7
  "/rooms/triple/triple-daybed.jpg",        // 8
  "/rooms/triple/triple-balcony-doors-sunlit.jpg", // 9
  "/rooms/family/family-vanity.jpg",        // 10
  "/rooms/triple/triple-dining.jpg",        // 11
  "/rooms/family/family-bathroom.jpg",      // 12
  "/rooms/triple/triple-bed-angle.jpg",     // 13
  "/rooms/family/family-bed-window.jpg",    // 14 (Swapped with 4)
];

/* ── Reviews ── */
const reviews = [
  {
    name: "Priya Nair",
    location: "Colombo, Sri Lanka",
    rating: 5,
    text: "An absolute gem in Nuwara Eliya. The stone wall room is stunning and the views from the balcony are breathtaking. We woke up every morning to misty mountains and fresh tea estate air.",
    date: "October 2024",
  },
  {
    name: "James & Sophie T.",
    location: "London, United Kingdom",
    rating: 5,
    text: "Viora Lodge is exactly what we were looking for — peaceful, comfortable, and genuinely welcoming. The host's hospitality was exceptional. We didn't want to leave.",
    date: "September 2024",
  },
  {
    name: "Amara Pereira",
    location: "Kuala Lumpur, Malaysia",
    rating: 5,
    text: "Perfect location for exploring the hill country. The room was cozy and spotlessly clean, the breakfast was delicious, and the surrounding tea gardens are beautiful. Highly recommended.",
    date: "August 2024",
  },
];

/* ════════════════════════════════════════
   MAIN PAGE COMPONENT
════════════════════════════════════════ */
export default function Home() {
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const [lightbox, setLightbox] = useState<{
    isOpen: boolean;
    images: string[];
    title: string;
  }>({ isOpen: false, images: [], title: "" });

  // Scroll tracking
  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 80);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Scroll reveal
  useEffect(() => {
    const els = document.querySelectorAll(".reveal, .reveal-left, .reveal-right");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) e.target.classList.add("revealed");
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -40px 0px" }
    );
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const openGallery = useCallback((room: Room) => {
    setLightbox({ isOpen: true, images: room.images, title: room.name });
  }, []);

  const openBookingForRoom = useCallback((room: Room) => {
    setSelectedRoom(room);
  }, []);

  const openDefaultBooking = useCallback(() => {
    setSelectedRoom(rooms[0]);
  }, []);

  /* ─── SECTION STYLES ─── */
  const sectionPadding = "96px 24px";
  const maxWidth = "1200px";

  return (
    <div style={{ backgroundColor: "var(--ivory)", minHeight: "100vh" }}>
      {/* ══════════════════════════════════
          NAVBAR
      ══════════════════════════════════ */}
      <Navbar onOpenBooking={openDefaultBooking} />

      {/* ══════════════════════════════════
          HERO
      ══════════════════════════════════ */}
      <section
        id="home"
        style={{
          position: "relative",
          height: "100vh",
          minHeight: "620px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          overflow: "hidden",
          backgroundColor: "#1c1c1c",
        }}
      >
        {/* Background image */}
        <div
          className="img-zoom"
          style={{ position: "absolute", inset: 0 }}
        >
          <img
            src="/hero.jpg"
            alt="Viora Lodge — Nuwara Eliya"
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "center",
              display: "block",
            }}
          />
        </div>

        {/* Gradient overlay — elegant, not too heavy */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(to bottom, rgba(10,10,10,0.25) 0%, rgba(10,10,10,0.55) 60%, rgba(10,10,10,0.75) 100%)",
          }}
        />

        {/* Hero content */}
        <div
          style={{
            position: "relative",
            zIndex: 10,
            textAlign: "center",
            padding: "0 24px",
            maxWidth: "760px",
            margin: "0 auto",
          }}
        >
          {/* Eyebrow */}
          <span
            style={{
              display: "inline-block",
              fontFamily: "var(--font-body)",
              fontSize: "11px",
              fontWeight: 600,
              letterSpacing: "4px",
              textTransform: "uppercase",
              color: "var(--gold-light)",
              marginBottom: "20px",
              opacity: 0,
              animation: "fadeUp 0.9s cubic-bezier(0.16,1,0.3,1) 0.2s forwards",
            }}
          >
            Nuwara Eliya, Sri Lanka
          </span>

          {/* H1 */}
          <h1
            style={{
              fontFamily: "var(--font-heading)",
              fontSize: "clamp(42px, 7vw, 72px)",
              fontWeight: 500,
              color: "var(--white)",
              lineHeight: 1.1,
              marginBottom: "20px",
              opacity: 0,
              animation: "fadeUp 0.9s cubic-bezier(0.16,1,0.3,1) 0.4s forwards",
            }}
          >
            Your Peaceful Escape
          </h1>

          {/* Divider line */}
          <div
            style={{
              width: "40px",
              height: "1px",
              backgroundColor: "var(--gold)",
              margin: "0 auto 24px",
              opacity: 0,
              animation: "fadeUp 0.9s cubic-bezier(0.16,1,0.3,1) 0.6s forwards",
            }}
          />

          {/* Subtitle */}
          <p
            style={{
              fontFamily: "var(--font-body)",
              fontSize: "clamp(15px, 2.2vw, 18px)",
              fontWeight: 300,
              color: "rgba(255,255,255,0.85)",
              lineHeight: 1.7,
              marginBottom: "40px",
              opacity: 0,
              animation: "fadeUp 0.9s cubic-bezier(0.16,1,0.3,1) 0.7s forwards",
            }}
          >
            Comfortable stays surrounded by the natural beauty of Nuwara Eliya —
            <br className="hidden md:block" />
            where misty mornings meet warm hospitality.
          </p>

          {/* CTAs */}
          <div
            style={{
              display: "flex",
              gap: "14px",
              justifyContent: "center",
              flexWrap: "wrap",
              opacity: 0,
              animation: "fadeUp 0.9s cubic-bezier(0.16,1,0.3,1) 0.85s forwards",
            }}
          >
            <button onClick={openDefaultBooking} className="btn-gold">
              Book Your Stay
            </button>
            <a href="#rooms" className="btn-white">
              Explore Rooms
            </a>
          </div>
        </div>

        {/* Scroll indicator */}
        <div
          className="scroll-indicator"
          style={{
            position: "absolute",
            bottom: "36px",
            left: "50%",
            transform: "translateX(-50%)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "6px",
            opacity: 0,
            animation: "fadeUp 0.9s cubic-bezier(0.16,1,0.3,1) 1.2s forwards",
          }}
        >
          <span
            style={{
              fontFamily: "var(--font-body)",
              fontSize: "9px",
              fontWeight: 600,
              letterSpacing: "2.5px",
              textTransform: "uppercase",
              color: "rgba(255,255,255,0.5)",
            }}
          >
            Scroll
          </span>
          <div
            style={{
              width: "1px",
              height: "40px",
              backgroundColor: "rgba(255,255,255,0.4)",
            }}
          />
        </div>
      </section>

      {/* Hero fade keyframes — inline style tag */}
      <style>{`
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(24px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .gallery-item:hover .gallery-hint { background-color: rgba(28,28,28,0.3) !important; }
        .gallery-hint-text:hover { opacity: 1 !important; }
        .room-card:hover .gallery-hint { background-color: rgba(28,28,28,0.3) !important; }
        .room-card:hover .gallery-hint-text { opacity: 1 !important; }
      `}</style>

      {/* ══════════════════════════════════
          WELCOME / ABOUT
      ══════════════════════════════════ */}
      <section
        id="about"
        style={{ padding: sectionPadding, backgroundColor: "var(--white)" }}
      >
        <div
          style={{
            maxWidth,
            margin: "0 auto",
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "80px",
            alignItems: "center",
          }}
          className="md:grid-cols-2 grid-cols-1"
        >
          {/* Text side */}
          <div className="reveal-left">
            <span className="section-label" style={{ marginBottom: "16px" }}>
              Welcome to Viora Lodge
            </span>
            <div
              style={{
                width: "40px",
                height: "1px",
                backgroundColor: "var(--gold)",
                margin: "16px 0 24px",
              }}
            />
            <h2
              style={{
                fontFamily: "var(--font-heading)",
                fontSize: "clamp(30px, 4vw, 40px)",
                fontWeight: 500,
                color: "var(--charcoal)",
                lineHeight: 1.2,
                marginBottom: "24px",
              }}
            >
              A Peaceful Stay in
              <br />
              Nuwara Eliya
            </h2>
            <p
              style={{
                fontSize: "15px",
                color: "var(--warm-gray)",
                lineHeight: 1.85,
                marginBottom: "20px",
              }}
            >
              Nestled in a quiet neighbourhood in the heart of Sri Lanka's hill country,
              Viora Lodge offers a genuinely peaceful retreat from the bustle of everyday life.
              Wake up to crisp mountain air, misty mornings, and the gentle rustling of
              surrounding tea estates.
            </p>
            <p
              style={{
                fontSize: "15px",
                color: "var(--warm-gray)",
                lineHeight: 1.85,
                marginBottom: "36px",
              }}
            >
              We believe that a great stay comes from warm hospitality, comfortable rooms,
              and beautiful surroundings. At Viora Lodge, all three come naturally.
            </p>

            {/* Three highlights */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr 1fr",
                gap: "20px",
                borderTop: "1px solid var(--beige-dark)",
                paddingTop: "32px",
              }}
            >
              {[
                { number: "2", label: "Boutique\nRooms" },
                { number: "7+", label: "Years of\nHospitality" },
                { number: "★4.9", label: "Guest\nRating" },
              ].map(({ number, label }) => (
                <div key={label} style={{ textAlign: "center" }}>
                  <span
                    style={{
                      display: "block",
                      fontFamily: "var(--font-heading)",
                      fontSize: "28px",
                      fontWeight: 600,
                      color: "var(--charcoal)",
                      lineHeight: 1,
                      marginBottom: "6px",
                    }}
                  >
                    {number}
                  </span>
                  <span
                    style={{
                      display: "block",
                      fontSize: "11px",
                      fontWeight: 600,
                      letterSpacing: "0.5px",
                      color: "var(--warm-gray-light)",
                      whiteSpace: "pre-line",
                      textAlign: "center",
                    }}
                  >
                    {label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Image side */}
          <div className="reveal-right" style={{ position: "relative" }}>
            <div
              className="img-zoom"
              style={{ aspectRatio: "4/5", backgroundColor: "var(--beige)" }}
            >
              <img
                src="/about-lodge.jpg?v=3"
                alt="Sunlit mountain balcony and tea hills at Viora Lodge"
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  objectPosition: "center center",
                  display: "block",
                }}
              />
            </div>
            {/* Floating accent card */}
            <div
              style={{
                position: "absolute",
                bottom: "28px",
                left: "-24px",
                backgroundColor: "var(--white)",
                padding: "16px 20px",
                boxShadow: "0 8px 32px rgba(28,28,28,0.12)",
                borderLeft: "3px solid var(--gold)",
                maxWidth: "200px",
              }}
            >
              <p
                style={{
                  fontFamily: "var(--font-heading)",
                  fontSize: "13px",
                  fontStyle: "italic",
                  color: "var(--charcoal)",
                  lineHeight: 1.5,
                  marginBottom: "6px",
                }}
              >
                "Beautifully peaceful and genuinely welcoming."
              </p>
              <span
                style={{
                  fontSize: "10px",
                  fontWeight: 600,
                  letterSpacing: "1px",
                  color: "var(--warm-gray-light)",
                  textTransform: "uppercase",
                }}
              >
                Guest Review
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════
          ROOMS
      ══════════════════════════════════ */}
      <section
        id="rooms"
        style={{ padding: sectionPadding, backgroundColor: "var(--ivory)" }}
      >
        <div style={{ maxWidth, margin: "0 auto" }}>
          {/* Section header */}
          <div
            className="reveal"
            style={{ textAlign: "center", marginBottom: "64px" }}
          >
            <span className="section-label" style={{ marginBottom: "16px" }}>
              Our Rooms
            </span>
            <div
              style={{
                width: "40px",
                height: "1px",
                backgroundColor: "var(--gold)",
                margin: "16px auto 24px",
              }}
            />
            <h2
              style={{
                fontFamily: "var(--font-heading)",
                fontSize: "clamp(28px, 4vw, 38px)",
                fontWeight: 500,
                color: "var(--charcoal)",
                lineHeight: 1.25,
                maxWidth: "520px",
                margin: "0 auto",
              }}
            >
              Comfort Designed for a Relaxing Stay
            </h2>
          </div>

          {/* Rooms grid */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))",
              gap: "32px",
            }}
          >
            {rooms.map((room, i) => (
              <div
                key={room.id}
                className={`reveal reveal-delay-${i + 1}`}
              >
                <RoomCard
                  room={room}
                  onOpenGallery={openGallery}
                  onSelectBooking={openBookingForRoom}
                />
              </div>
            ))}
          </div>

          {/* Book any room CTA */}
          <div
            className="reveal"
            style={{ textAlign: "center", marginTop: "48px" }}
          >
            <p
              style={{
                fontSize: "14px",
                color: "var(--warm-gray)",
                marginBottom: "16px",
              }}
            >
              All rooms include complimentary breakfast, free Wi-Fi, and 24/7 hot water.
            </p>
            <button onClick={openDefaultBooking} className="btn-gold">
              Check Availability
            </button>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════
          AMENITIES
      ══════════════════════════════════ */}
      <section
        id="facilities"
        style={{ padding: sectionPadding, backgroundColor: "var(--beige)" }}
      >
        <div style={{ maxWidth, margin: "0 auto" }}>
          {/* Header */}
          <div
            className="reveal"
            style={{ textAlign: "center", marginBottom: "64px" }}
          >
            <span className="section-label" style={{ marginBottom: "16px" }}>
              Facilities & Amenities
            </span>
            <div
              style={{
                width: "40px",
                height: "1px",
                backgroundColor: "var(--gold)",
                margin: "16px auto 24px",
              }}
            />
            <h2
              style={{
                fontFamily: "var(--font-heading)",
                fontSize: "clamp(28px, 4vw, 38px)",
                fontWeight: 500,
                color: "var(--charcoal)",
                lineHeight: 1.25,
                maxWidth: "480px",
                margin: "0 auto",
              }}
            >
              Everything You Need for a Comfortable Stay
            </h2>
          </div>

          {/* Amenities grid */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
              gap: "2px",
              backgroundColor: "var(--beige-dark)",
            }}
          >
            {amenities.map((item, i) => (
              <div
                key={item.label}
                className={`amenity-item reveal reveal-delay-${(i % 4) + 1}`}
                style={{
                  backgroundColor: "var(--white)",
                  padding: "36px 28px",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  textAlign: "center",
                  gap: "14px",
                }}
              >
                <span style={{ color: "var(--sage)" }}>{item.icon}</span>
                <span
                  style={{
                    fontFamily: "var(--font-body)",
                    fontSize: "12px",
                    fontWeight: 600,
                    letterSpacing: "0.8px",
                    color: "var(--charcoal)",
                  }}
                >
                  {item.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════
          EXPERIENCE / LOCATION
      ══════════════════════════════════ */}
      <section
        id="experience"
        style={{ backgroundColor: "var(--charcoal)", overflow: "hidden" }}
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            minHeight: "560px",
          }}
          className="experience-grid"
        >
          {/* Image panel */}
          <div
            className="img-zoom reveal-left"
            style={{ position: "relative", minHeight: "400px" }}
          >
            <img
              src="/rooms/triple/triple-balcony-view.jpg"
              alt="Tea garden view from Viora Lodge"
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                display: "block",
                position: "absolute",
                inset: 0,
              }}
            />
          </div>

          {/* Text panel */}
          <div
            className="reveal-right"
            style={{
              padding: "72px 60px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              backgroundColor: "var(--charcoal-soft)",
            }}
          >
            <span
              className="section-label"
              style={{ marginBottom: "16px", color: "var(--gold-light)" }}
            >
              The Experience
            </span>
            <div
              style={{
                width: "40px",
                height: "1px",
                backgroundColor: "var(--gold)",
                margin: "16px 0 28px",
              }}
            />
            <h2
              style={{
                fontFamily: "var(--font-heading)",
                fontSize: "clamp(26px, 3.5vw, 36px)",
                fontWeight: 500,
                color: "var(--white)",
                lineHeight: 1.25,
                marginBottom: "24px",
              }}
            >
              The Beauty of the
              <br />
              Hill Country
            </h2>
            <p
              style={{
                fontSize: "14px",
                color: "rgba(255,255,255,0.65)",
                lineHeight: 1.85,
                marginBottom: "16px",
              }}
            >
              Nuwara Eliya sits at over 1,800 metres above sea level, draped in lush green
              tea estates and cool mountain air. It is a place that moves slowly, beautifully.
            </p>
            <p
              style={{
                fontSize: "14px",
                color: "rgba(255,255,255,0.65)",
                lineHeight: 1.85,
                marginBottom: "40px",
              }}
            >
              From Viora Lodge, you are minutes from Gregory Lake, Victoria Park, Hakgala
              Botanical Gardens, and some of Sri Lanka's finest tea estates. We are your
              perfect base for exploring it all.
            </p>

            {/* Nearby attractions */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "12px",
                borderTop: "1px solid rgba(255,255,255,0.1)",
                paddingTop: "32px",
              }}
            >
              {[
                "Gregory Lake — 2 min",
                "Victoria Park — 5 min",
                "Tea Plantations — 10 min",
                "Hakgala Gardens — 15 min",
                "Ramboda Falls — 25 min",
                "City Centre — 5 min",
              ].map((place) => (
                <div
                  key={place}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    fontSize: "12px",
                    color: "rgba(255,255,255,0.65)",
                    fontWeight: 500,
                    letterSpacing: "0.3px",
                  }}
                >
                  <span
                    style={{
                      width: "4px",
                      height: "4px",
                      borderRadius: "50%",
                      backgroundColor: "var(--gold)",
                      flexShrink: 0,
                    }}
                  />
                  {place}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── Google Map ── */}
        <div style={{ position: "relative", height: "360px" }}>
          <iframe
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3961.5!2d80.7718!3d6.9697!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3ae3883a35bfffff%3A0x1!2sViora+Lodge%2C+Nuwara+Eliya!5e0!3m2!1sen!2slk!4v1699900000000!5m2!1sen!2slk"
            width="100%"
            height="360"
            style={{ border: 0, display: "block", filter: "grayscale(20%) contrast(0.95)" }}
            allowFullScreen
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            title="Viora Lodge Location — Nuwara Eliya"
          />
          <div
            style={{
              position: "absolute",
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              pointerEvents: "none",
            }}
          >
            <a
              href="https://maps.app.goo.gl/CL3PyEpoTc8kyKeD8"
              target="_blank"
              rel="noopener noreferrer"
              style={{
                pointerEvents: "auto",
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                backgroundColor: "var(--white)",
                padding: "12px 22px",
                fontSize: "12px",
                fontWeight: 600,
                letterSpacing: "1px",
                color: "var(--charcoal)",
                textDecoration: "none",
                boxShadow: "0 4px 20px rgba(0,0,0,0.15)",
                fontFamily: "var(--font-body)",
                textTransform: "uppercase",
              }}
            >
              📍 Open in Google Maps
            </a>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════
          GALLERY
      ══════════════════════════════════ */}
      <section
        id="gallery"
        style={{ padding: `${sectionPadding.split(" ")[0]} 0`, backgroundColor: "var(--ivory)" }}
      >
        {/* Header */}
        <div
          className="reveal"
          style={{
            textAlign: "center",
            marginBottom: "48px",
            padding: "0 24px",
          }}
        >
          <span className="section-label" style={{ marginBottom: "16px" }}>
            Photo Gallery
          </span>
          <div
            style={{
              width: "40px",
              height: "1px",
              backgroundColor: "var(--gold)",
              margin: "16px auto 24px",
            }}
          />
          <h2
            style={{
              fontFamily: "var(--font-heading)",
              fontSize: "clamp(28px, 4vw, 38px)",
              fontWeight: 500,
              color: "var(--charcoal)",
              lineHeight: 1.25,
            }}
          >
            Life at Viora Lodge
          </h2>
        </div>

        {/* Curated 5-Photo Luxury Showcase */}
        <div className="showcase-grid-5 reveal" style={{ padding: "0 16px" }}>
          {/* Photo 1: Featured Left — Guitar & Acoustic Corner */}
          <div
            className="showcase-left"
            onClick={() =>
              setLightbox({
                isOpen: true,
                images: allGalleryImages,
                title: "Life at Viora Lodge",
              })
            }
          >
            <img
              src={showcaseImages[0].src}
              alt={showcaseImages[0].alt}
              style={{ objectPosition: "center center" }}
            />
            <div className="showcase-overlay">
              <div>
                <span
                  style={{
                    display: "inline-block",
                    fontFamily: "var(--font-body)",
                    fontSize: "10px",
                    fontWeight: 700,
                    letterSpacing: "2.5px",
                    textTransform: "uppercase",
                    color: "var(--gold-light)",
                    marginBottom: "6px",
                  }}
                >
                  {showcaseImages[0].tag}
                </span>
                <h4
                  style={{
                    fontFamily: "var(--font-heading)",
                    fontSize: "clamp(18px, 2.5vw, 24px)",
                    fontWeight: 500,
                    color: "var(--white)",
                    lineHeight: 1.25,
                    marginBottom: "6px",
                  }}
                >
                  {showcaseImages[0].subtitle}
                </h4>
                <p
                  style={{
                    fontSize: "12px",
                    color: "rgba(255,255,255,0.75)",
                    display: "flex",
                    alignItems: "center",
                    gap: "6px",
                  }}
                >
                  <span>Click to view full gallery</span>
                  <span>→</span>
                </p>
              </div>
            </div>
          </div>

          {/* Photos 2, 3, 4, 5: 2x2 Grid on Right */}
          <div className="showcase-right">
            {showcaseImages.slice(1).map((img, idx) => {
              const isLast = idx === 3; // 5th photo overall
              return (
                <div
                  key={idx}
                  className="showcase-item"
                  onClick={() =>
                    setLightbox({
                      isOpen: true,
                      images: allGalleryImages,
                      title: "Life at Viora Lodge",
                    })
                  }
                >
                  <img src={img.src} alt={img.alt} />
                  <div className="showcase-overlay">
                    <span
                      style={{
                        fontFamily: "var(--font-body)",
                        fontSize: "11px",
                        fontWeight: 600,
                        letterSpacing: "1px",
                        textTransform: "uppercase",
                        color: "var(--white)",
                      }}
                    >
                      {img.tag}
                    </span>
                  </div>

                  {/* On the 5th photo, show the View All Photos pill badge */}
                  {isLast && (
                    <div className="view-all-badge">
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                        <circle cx="12" cy="13" r="4" />
                      </svg>
                      <span>View All Photos ({allGalleryImages.length})</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════
          REVIEWS
      ══════════════════════════════════ */}
      <section
        style={{ padding: sectionPadding, backgroundColor: "var(--white)" }}
      >
        <div style={{ maxWidth, margin: "0 auto" }}>
          {/* Header */}
          <div
            className="reveal"
            style={{ textAlign: "center", marginBottom: "56px" }}
          >
            <span className="section-label" style={{ marginBottom: "16px" }}>
              Guest Reviews
            </span>
            <div
              style={{
                width: "40px",
                height: "1px",
                backgroundColor: "var(--gold)",
                margin: "16px auto 24px",
              }}
            />
            <h2
              style={{
                fontFamily: "var(--font-heading)",
                fontSize: "clamp(28px, 4vw, 36px)",
                fontWeight: 500,
                color: "var(--charcoal)",
                lineHeight: 1.25,
              }}
            >
              What Our Guests Say
            </h2>
          </div>

          {/* Review cards */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
              gap: "24px",
            }}
          >
            {reviews.map((review, i) => (
              <div
                key={review.name}
                className={`review-card reveal reveal-delay-${i + 1}`}
                style={{ padding: "36px 32px" }}
              >
                {/* Stars */}
                <div
                  style={{
                    display: "flex",
                    gap: "3px",
                    marginBottom: "20px",
                  }}
                >
                  {Array.from({ length: review.rating }).map((_, si) => (
                    <span
                      key={si}
                      style={{
                        color: "var(--gold)",
                        fontSize: "14px",
                        lineHeight: 1,
                      }}
                    >
                      ★
                    </span>
                  ))}
                </div>

                {/* Review text */}
                <p
                  style={{
                    fontFamily: "var(--font-heading)",
                    fontSize: "16px",
                    fontStyle: "italic",
                    color: "var(--charcoal)",
                    lineHeight: 1.7,
                    marginBottom: "24px",
                  }}
                >
                  "{review.text}"
                </p>

                {/* Divider */}
                <div
                  style={{
                    width: "32px",
                    height: "1px",
                    backgroundColor: "var(--gold)",
                    marginBottom: "16px",
                  }}
                />

                {/* Reviewer */}
                <div>
                  <span
                    style={{
                      display: "block",
                      fontSize: "13px",
                      fontWeight: 600,
                      color: "var(--charcoal)",
                      marginBottom: "3px",
                    }}
                  >
                    {review.name}
                  </span>
                  <span
                    style={{
                      display: "block",
                      fontSize: "11px",
                      color: "var(--warm-gray-light)",
                      letterSpacing: "0.3px",
                    }}
                  >
                    {review.location} · {review.date}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════
          CTA SECTION
      ══════════════════════════════════ */}
      <section
        style={{
          position: "relative",
          padding: "120px 24px",
          overflow: "hidden",
          backgroundColor: "var(--charcoal)",
        }}
      >
        {/* Background image */}
        <div
          className="img-zoom"
          style={{
            position: "absolute",
            inset: 0,
            opacity: 0.3,
          }}
        >
          <img
            src="/rooms/family/family-stone-wall.jpg"
            alt=""
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              display: "block",
            }}
          />
        </div>

        <div
          className="reveal"
          style={{
            position: "relative",
            zIndex: 10,
            textAlign: "center",
            maxWidth: "580px",
            margin: "0 auto",
          }}
        >
          <span
            className="section-label"
            style={{ marginBottom: "16px", color: "var(--gold-light)" }}
          >
            Begin Your Escape
          </span>
          <div
            style={{
              width: "40px",
              height: "1px",
              backgroundColor: "var(--gold)",
              margin: "16px auto 28px",
            }}
          />
          <h2
            style={{
              fontFamily: "var(--font-heading)",
              fontSize: "clamp(30px, 4vw, 44px)",
              fontWeight: 500,
              color: "var(--white)",
              lineHeight: 1.2,
              marginBottom: "20px",
            }}
          >
            Ready for Your Peaceful Escape?
          </h2>
          <p
            style={{
              fontSize: "15px",
              color: "rgba(255,255,255,0.7)",
              lineHeight: 1.75,
              marginBottom: "40px",
            }}
          >
            Stay with us and experience the calm beauty of Nuwara Eliya.
            <br />
            Book directly for the best rate — pay upon arrival.
          </p>
          <div
            style={{
              display: "flex",
              gap: "14px",
              justifyContent: "center",
              flexWrap: "wrap",
            }}
          >
            <button onClick={openDefaultBooking} className="btn-gold">
              Book Your Stay
            </button>
            <a
              href={`https://wa.me/94776636606?text=${encodeURIComponent("Hello Viora Lodge! I would like to inquire about room availability.")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-white"
            >
              Contact Us
            </a>
          </div>

          {/* Trust note */}
          <p
            style={{
              marginTop: "28px",
              fontSize: "11px",
              color: "rgba(255,255,255,0.4)",
              letterSpacing: "0.5px",
            }}
          >
            Direct booking · Best rate guaranteed · Pay on arrival
          </p>
        </div>
      </section>

      {/* ══════════════════════════════════
          FOOTER
      ══════════════════════════════════ */}
      <footer
        id="contact"
        style={{
          backgroundColor: "var(--charcoal-soft)",
          color: "rgba(255,255,255,0.65)",
          fontFamily: "var(--font-body)",
        }}
      >
        {/* Main footer grid */}
        <div
          style={{
            maxWidth,
            margin: "0 auto",
            padding: "72px 24px 48px",
            display: "grid",
            gridTemplateColumns: "1.5fr 1fr 1fr 1fr",
            gap: "48px",
          }}
          className="footer-grid"
        >
          {/* Brand column */}
          <div>
            <img
              src="/logo.png"
              alt="Viora Lodge"
              style={{
                height: "46px",
                width: "auto",
                marginBottom: "16px",
                filter: "drop-shadow(0 2px 6px rgba(0,0,0,0.4))",
                opacity: 0.95,
              }}
            />
            <p
              style={{
                fontSize: "13px",
                lineHeight: 1.8,
                marginBottom: "24px",
                maxWidth: "240px",
              }}
            >
              Your peaceful escape in the hills of Nuwara Eliya, Sri Lanka.
              Comfortable rooms, warm hospitality, beautiful surroundings.
            </p>
            {/* Social links */}
            <div style={{ display: "flex", gap: "14px" }}>
              <a
                href="https://www.facebook.com/share/1Cj8ABtTYM/"
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  width: "36px",
                  height: "36px",
                  border: "1px solid rgba(255,255,255,0.2)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "rgba(255,255,255,0.65)",
                  textDecoration: "none",
                  fontSize: "14px",
                  transition: "border-color 0.2s, color 0.2s",
                }}
                title="Facebook"
              >
                f
              </a>
              <a
                href="https://www.instagram.com/viora.lodge"
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  width: "36px",
                  height: "36px",
                  border: "1px solid rgba(255,255,255,0.2)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "rgba(255,255,255,0.65)",
                  textDecoration: "none",
                  fontSize: "14px",
                  transition: "border-color 0.2s, color 0.2s",
                }}
                title="Instagram"
              >
                ◎
              </a>
              <a
                href={`https://wa.me/94776636606?text=${encodeURIComponent("Hello Viora Lodge!")}`}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  width: "36px",
                  height: "36px",
                  border: "1px solid rgba(255,255,255,0.2)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "rgba(255,255,255,0.65)",
                  textDecoration: "none",
                  fontSize: "14px",
                  transition: "border-color 0.2s, color 0.2s",
                }}
                title="WhatsApp"
              >
                ✉
              </a>
            </div>
          </div>

          {/* Quick links */}
          <div>
            <h4
              style={{
                fontSize: "11px",
                fontWeight: 700,
                letterSpacing: "2px",
                textTransform: "uppercase",
                color: "var(--white)",
                marginBottom: "20px",
              }}
            >
              Navigate
            </h4>
            {["Home", "Rooms", "About", "Gallery", "Facilities", "Contact"].map(
              (link) => (
                <a
                  key={link}
                  href={`#${link.toLowerCase()}`}
                  style={{
                    display: "block",
                    fontSize: "13px",
                    color: "rgba(255,255,255,0.55)",
                    textDecoration: "none",
                    marginBottom: "10px",
                    transition: "color 0.2s",
                  }}
                >
                  {link}
                </a>
              )
            )}
          </div>

          {/* Contact */}
          <div>
            <h4
              style={{
                fontSize: "11px",
                fontWeight: 700,
                letterSpacing: "2px",
                textTransform: "uppercase",
                color: "var(--white)",
                marginBottom: "20px",
              }}
            >
              Contact
            </h4>
            <div style={{ fontSize: "13px", lineHeight: 1.8 }}>
              <p style={{ marginBottom: "12px" }}>
                No. 24/2, Wajirapura
                <br />
                Nuwara Eliya, Sri Lanka
              </p>
              <a
                href="tel:+94776636606"
                style={{ display: "block", color: "rgba(255,255,255,0.55)", textDecoration: "none", marginBottom: "6px" }}
              >
                +94 77 663 6606
              </a>
              <a
                href="mailto:gmail-vioralodge@gmail.com"
                style={{ display: "block", color: "rgba(255,255,255,0.55)", textDecoration: "none" }}
              >
                vioralodge@gmail.com
              </a>
            </div>
          </div>

          {/* Book direct */}
          <div>
            <h4
              style={{
                fontSize: "11px",
                fontWeight: 700,
                letterSpacing: "2px",
                textTransform: "uppercase",
                color: "var(--white)",
                marginBottom: "20px",
              }}
            >
              Book Direct
            </h4>
            <p
              style={{
                fontSize: "13px",
                lineHeight: 1.75,
                marginBottom: "20px",
                color: "rgba(255,255,255,0.55)",
              }}
            >
              Book directly on our website for the best rates and flexible payment upon arrival.
            </p>
            <button
              onClick={openDefaultBooking}
              className="btn-gold"
              style={{ padding: "11px 20px", fontSize: "10px", letterSpacing: "1.5px" }}
            >
              Book Now
            </button>
          </div>
        </div>

        {/* Footer bottom bar */}
        <div
          style={{
            borderTop: "1px solid rgba(255,255,255,0.08)",
            padding: "20px 24px",
            maxWidth,
            margin: "0 auto",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontSize: "11px",
            color: "rgba(255,255,255,0.3)",
            flexWrap: "wrap",
            gap: "8px",
          }}
        >
          <span>© 2026 Viora Lodge, Nuwara Eliya. All Rights Reserved.</span>
          <span>Designed with care for our guests.</span>
        </div>
      </footer>

      {/* ══════════════════════════════════
          MODALS & FLOATING ACTIONS
      ══════════════════════════════════ */}
      <FloatingActions
        isScrolled={isScrolled}
        onOpenBooking={openDefaultBooking}
      />

      <ImageLightbox
        isOpen={lightbox.isOpen}
        onClose={() => setLightbox((p) => ({ ...p, isOpen: false }))}
        images={lightbox.images}
        title={lightbox.title}
      />

      <BookingModal
        room={selectedRoom}
        onClose={() => setSelectedRoom(null)}
      />

      {/* Responsive overrides */}
      <style>{`
        @media (max-width: 900px) {
          .experience-grid {
            grid-template-columns: 1fr !important;
          }
        }
        @media (max-width: 768px) {
          .footer-grid {
            grid-template-columns: 1fr 1fr !important;
            gap: 36px !important;
          }
        }
        @media (max-width: 520px) {
          .footer-grid {
            grid-template-columns: 1fr !important;
          }
        }
        /* Welcome section responsive */
        @media (max-width: 860px) {
          .welcome-grid, [style*="grid-template-columns: 1fr 1fr"] {
            grid-template-columns: 1fr !important;
          }
        }
        /* Gallery hover hint */
        .gallery-item:hover .gallery-hint-text {
          opacity: 1 !important;
        }
      `}</style>
    </div>
  );
}
