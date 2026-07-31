import type { Metadata, Viewport } from "next";
import { Fraunces, Outfit } from "next/font/google";
import { PwaRegister } from "@/components/pwa/PwaRegister";
import "./globals.css";

const display = Fraunces({
  variable: "--font-display",
  subsets: ["latin"],
  axes: ["SOFT", "WONK", "opsz"],
});

const body = Outfit({
  variable: "--font-body",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://undercover-suj.pages.dev"),
  title: "Undercover — Word Party Game",
  description:
    "Pass-and-play PWA: Civilians, Undercover, and Mr. White. Find the impostors before they blend in.",
  applicationName: "Undercover",
  openGraph: {
    title: "Undercover — Word Party Game",
    description:
      "The pass-and-play party game of bluffing. 3–12 players, 3,000+ word pairs, one shared phone.",
    url: "/",
    siteName: "Undercover",
    type: "website",
    images: [{ url: "/og.png", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Undercover — Word Party Game",
    description:
      "The pass-and-play party game of bluffing. 3–12 players, 3,000+ word pairs, one shared phone.",
    images: ["/og.png"],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Undercover",
  },
  formatDetection: {
    telephone: false,
  },
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180" }],
  },
  manifest: "/manifest.webmanifest",
  // Next may emit mobile-web-app-capable only; keep the Apple-prefixed tag too.
  other: {
    "apple-mobile-web-app-capable": "yes",
    "mobile-web-app-capable": "yes",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0b0e0c" },
    { color: "#0b0e0c" },
  ],
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${body.variable} h-full antialiased`}
    >
      <body className="min-h-full">
        <PwaRegister />
        <div id="__game-root">{children}</div>
      </body>
    </html>
  );
}
