import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin();

const nextConfig: NextConfig = {
  // Keep native <img>/<video> paths as harvested; no image optimizer required for parity
  images: {
    unoptimized: true,
  },
  // Match live trailing-slash URLs where possible
  trailingSlash: false,
  // Dev proxy: /api → Django so admin sessions stay same-origin (cookies work
  // without CORS). In production admin.karagat.kg will be reverse-proxied.
  async rewrites() {
    const apiTarget = process.env.API_PROXY_TARGET || "http://localhost:8000";
    return [
      {
        source: "/api/:path*",
        destination: `${apiTarget}/api/:path*`,
      },
    ];
  },
  // SEO: old restaurant menu route → hotel rooms
  async redirects() {
    return [
      {
        source: "/menu",
        destination: "/rooms",
        permanent: true,
      },
      {
        source: "/:locale/menu",
        destination: "/:locale/rooms",
        permanent: true,
      },
    ];
  },
};

export default withNextIntl(nextConfig);