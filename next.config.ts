import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [{ protocol: "https", hostname: "*.public.blob.vercel-storage.com" }, { protocol: "https", hostname: "i.ytimg.com" }],
  },
  experimental: { serverActions: { bodySizeLimit: "4mb" } },
  async redirects() {
    return [
      { source: "/showroom/catalogue", destination: "/shop", permanent: true },
      { source: "/showroom/catalogue/:category", destination: "/shop/:category", permanent: true },
      { source: "/showroom/products/:slug", destination: "/shop/product/:slug", permanent: true },
    ];
  },
  async headers() {
    return [{
      source: "/:path*",
      headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "X-Frame-Options", value: "SAMEORIGIN" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
      ],
    }];
  },
};

export default nextConfig;
