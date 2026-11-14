import type { Metadata } from "next";
import { Playfair_Display, Montserrat } from "next/font/google";
import "./globals.css";

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

const montserrat = Montserrat({
  subsets: ["latin"],
  variable: "--font-montserrat",
  display: "swap",
  weight: ["300", "400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Viora Lodge — Your Peaceful Escape in Nuwara Eliya, Sri Lanka",
  description:
    "Experience a peaceful retreat at Viora Lodge, a boutique guest house nestled in the heart of Nuwara Eliya, Sri Lanka. Surrounded by lush tea gardens, cool mountain air, and warm hospitality.",
  keywords:
    "Viora Lodge, Nuwara Eliya, Sri Lanka, boutique hotel, guest house, tea country, hill country, accommodation, peaceful stay",
  openGraph: {
    title: "Viora Lodge — Your Peaceful Escape in Nuwara Eliya",
    description:
      "A boutique guest house surrounded by tea gardens and mountain beauty in Nuwara Eliya, Sri Lanka.",
    type: "website",
    images: ["/hero.jpg"],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${playfair.variable} ${montserrat.variable}`}>
      <body className="antialiased overflow-x-hidden">{children}</body>
    </html>
  );
}
