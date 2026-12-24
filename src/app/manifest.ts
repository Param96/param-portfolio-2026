import type { MetadataRoute } from "next";
import { BIO, HEADLINE } from "@/content/profile";

/**
 * Web App Manifest — provides PWA metadata, "Add to Home Screen" support,
 * and additional signals for search engines.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `Param Patel — ${HEADLINE}`,
    short_name: "Param Patel",
    description: BIO,
    start_url: "/",
    display: "standalone",
    background_color: "#F6F1E3",
    theme_color: "#2F3E46",
    orientation: "portrait-primary",
    icons: [
      {
        src: "/icon.png",
        sizes: "any",
        type: "image/png",
      },
    ],
  };
}
