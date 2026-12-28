import type { NextConfig } from "next";
import AVIF from "./src/lib/avif.json";

// The paintings, sounds and photographs keep their names when they change, so they are kept for a week, not for ever.
const KEEP = { key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=2592000" };

const nextConfig: NextConfig = {
  // Resolve metadata (including missing-article checks) before sending HTML.
  htmlLimitedBots: /.*/,
  async redirects() {
    return [
      // The old picture for shared links, still remembered by places where the site was posted.
      { source: "/opengraph-image", destination: "/social/home.jpg", permanent: true },
      // The old editor was here.
      { source: "/admin/studio/:path*", destination: "/admin", permanent: false },
      { source: "/blog/travels", destination: "/blog#travels", permanent: false },
      {
        source: "/resume",
        destination: "/resume.pdf",
        permanent: true,
      },
      {
        source: "/projects/:slug",
        destination: "/projects",
        permanent: true,
      },
      {
        source: "/:path*",
        has: [
          {
            type: "host",
            value: "www.parampatel.in",
          },
        ],
        destination: "https://parampatel.in/:path*",
        permanent: true,
      },
    ];
  },
  async rewrites() {
    return {
      // Smaller AVIF copies of some paintings, for browsers that accept them (scripts/world/avif.cjs).
      beforeFiles: [
        {
          source: `/world/:kind(${AVIF.join("|")})-:time(dawn|day|dusk|night).webp`,
          has: [{ type: "header", key: "accept", value: ".*image/avif.*" }],
          destination: "/world/avif/:kind-:time.avif",
        },
      ],
      afterFiles: [
      {
        source: "/ingest/static/:path*",
        destination: "https://us-assets.i.posthog.com/static/:path*",
      },
      {
        source: "/ingest/array/:path*",
        destination: "https://us-assets.i.posthog.com/array/:path*",
      },
      {
        source: "/ingest/:path*",
        destination: "https://us.i.posthog.com/:path*",
      },
      ],
      fallback: [],
    };
  },
  trailingSlash: false,
  images: {
    formats: ["image/avif", "image/webp"],
    // The higher one is for a photograph that fills the screen.
    qualities: [75, 85],
  },
  async headers() {
    return [
      { source: "/world/:path*", headers: [KEEP, { key: "Vary", value: "Accept" }] },
      { source: "/audio/:path*", headers: [KEEP] },
      { source: "/:photo(founder-portrait.webp|noise.svg)", headers: [KEEP] },
      { source: "/project-images/:path*", headers: [KEEP] },
      { source: "/uploads/:path*", headers: [KEEP] },
      { source: "/social/:path*", headers: [KEEP] },
      {
        source: "/(.*)",
        headers: [
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "X-Frame-Options",
            value: "SAMEORIGIN",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          // Nothing here asks for any of these.
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
      {
        source: "/api/:path*",
        headers: [
          {
            key: "X-Robots-Tag",
            value: "noindex, nofollow",
          },
        ],
      },
      {
        source: "/admin/:path*",
        headers: [
          {
            key: "X-Robots-Tag",
            value: "noindex, nofollow",
          },
        ],
      },
      {
        source: "/sign-in/:path*",
        headers: [
          {
            key: "X-Robots-Tag",
            value: "noindex, nofollow",
          },
        ],
      },
      {
        source: "/sign-up/:path*",
        headers: [
          {
            key: "X-Robots-Tag",
            value: "noindex, nofollow",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
