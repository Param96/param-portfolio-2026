import type { MetadataRoute } from "next";
import { BIO } from "@/content/profile";
import { SITE_NAME, SITE_TITLE } from "@/lib/seo";

/** What a phone or computer uses when the site is added to its home screen. The icons are drawn by scripts/world/brand.mjs. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE_TITLE,
    short_name: SITE_NAME,
    description: BIO,
    start_url: "/",
    display: "standalone",
    background_color: "#fbf0d6",
    theme_color: "#5b3823",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
