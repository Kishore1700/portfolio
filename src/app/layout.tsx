import type { Metadata, Viewport } from "next";
import { Inter, Pixelify_Sans, Silkscreen } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const pixel = Pixelify_Sans({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-pixel", display: "swap" });
const label = Silkscreen({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-label", display: "swap" });

export const metadata: Metadata = {
  title: "Kishore P M — Full-stack developer",
  description:
    "Portfolio of Kishore P M, a full-stack developer and MCA candidate at Sona College of Technology, building backend systems, AI tools and interactive 3D interfaces.",
  keywords: ["Kishore P M", "Full-stack developer", "Next.js", "Three.js", "PostgreSQL", "Portfolio"],
};

export const viewport: Viewport = {
  themeColor: "#5FB7F2",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning className={`no-js ${inter.variable} ${pixel.variable} ${label.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.remove('no-js')" }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
