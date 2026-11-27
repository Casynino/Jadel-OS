import type { Metadata, Viewport } from "next";
import { Inter, Barlow_Condensed, Archivo } from "next/font/google";
import "./globals.css";
import { SITE } from "@/lib/content";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const barlow = Barlow_Condensed({ subsets: ["latin"], weight: ["600", "700", "800"], style: ["normal", "italic"], variable: "--font-barlow", display: "swap" });
const archivo = Archivo({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--font-archivo", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: "JADEL Football Academy & JADEL FA Sports", template: "%s | JADEL" },
  description:
    "JADEL Football Academy develops young footballers in Zimbabwe and China. JADEL FA Sports supplies football kits, sportswear, boots and custom team uniforms.",
  openGraph: { siteName: "JADEL", type: "website", locale: "en_GB", images: ["/images/academy/squad-photo-harare.jpg"] },
  appleWebApp: { capable: true, title: "JADEL", statusBarStyle: "black-translucent" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = { themeColor: "#0b1220", viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${barlow.variable} ${archivo.variable}`}>
      <body className="min-h-dvh font-sans">{children}</body>
    </html>
  );
}
