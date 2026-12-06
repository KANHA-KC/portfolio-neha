/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    agentUpgrade: "security"
  },
  images: {
    formats: ["image/avif", "image/webp"],
    // Images uploaded to the Wix Media Manager
    remotePatterns: [new URL("https://static.wixstatic.com/**")]
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" }
        ]
      },
      {
        source: "/(Projects|brand|story|tools|logo-marquee|intro|fonts)/:path*",
        headers: [
          { key: "Cache-Control", value: "public, max-age=31536000, stale-while-revalidate=86400" }
        ]
      }
    ];
  },
  async redirects() {
    return [
      { source: "/projects", destination: "/work", permanent: true },
      { source: "/projects/:id", destination: "/work/:id", permanent: true },
      { source: "/expertise", destination: "/about", permanent: true }
    ];
  }
};

export default nextConfig;
