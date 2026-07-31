import type { NextConfig } from "next";
import withPWAInit from "@ducanh2912/next-pwa";

const nextConfig: NextConfig = {
  // Fully static client app → Cloudflare Pages
  output: "export",
  images: { unoptimized: true },
  reactStrictMode: true,
  turbopack: {},
};

const withPWA = withPWAInit({
  dest: "public",
  disable: process.env.NODE_ENV === "development",
  register: true,
  // Ensure install criteria: SW with fetch handler + offline shell
  fallbacks: {
    document: "/",
  },
  workboxOptions: {
    disableDevLogs: true,
  },
});

// PWA webpack plugin only for production builds (`next build --webpack`).
export default process.env.NODE_ENV === "production"
  ? withPWA(nextConfig)
  : nextConfig;
