import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import PublicLayoutWrapper from "@/components/PublicLayoutWrapper";
import LivingSystemProvider from "@/components/global/LivingSystemProvider";
import OracleRootTrigger from "@/components/ui/OracleRootTrigger";
import { ARRIVAL_SCRIPT } from "@/lib/arrival";
import SynestheticAudio from "@/components/global/SynestheticAudio";
import { BIO, researchInterests } from "@/content/profile";
import { DEFAULT_SOCIAL_IMAGE, PERSON_JSONLD, SITE_NAME, SITE_TITLE, SITE_URL } from "@/lib/seo";

const fraunces = localFont({
  src: "./fonts/fraunces-latin.woff2",
  weight: "400 700",
  variable: "--font-fraunces",
  display: "swap",
});

const inter = localFont({
  src: "./fonts/inter-latin.woff2",
  weight: "400 700",
  variable: "--font-inter",
  display: "swap",
});

const caveat = localFont({
  src: "./fonts/caveat-latin.woff2",
  weight: "700",
  variable: "--font-caveat",
  preload: false, // Handwriting, mostly further down the page.
  display: "swap",
});

/** The signboard's wood. */
export const viewport: Viewport = { themeColor: "#5b3823" };

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: SITE_NAME,
  title: { default: SITE_TITLE, template: "%s | Param Patel" },
  description: BIO,
  keywords: ["Param Patel", "Computer Science student", ...researchInterests, "Python", "India"],
  authors: [{ name: "Param Patel", url: SITE_URL }],
  creator: "Param Patel",
  publisher: "Param Patel",
  openGraph: { type: "website", locale: "en_US", siteName: SITE_NAME, title: SITE_TITLE, description: BIO, images: [DEFAULT_SOCIAL_IMAGE] },
  twitter: { card: "summary_large_image", creator: "@param_230", title: SITE_TITLE, description: BIO, images: [DEFAULT_SOCIAL_IMAGE] },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

import { PostHogProvider } from "@/providers/PostHogProvider";
import GoogleAnalytics from "@/components/GoogleAnalytics";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
      <html lang="en" className={`${fraunces.variable} ${inter.variable} ${caveat.variable}`} suppressHydrationWarning>
        <head>
          {/* Set the visitor's time of day before the first paint. The hours are kept in lib/hours.ts, the paintings in lib/arrival.ts. */}
          <script suppressHydrationWarning dangerouslySetInnerHTML={{ __html: ARRIVAL_SCRIPT }} />
          <GoogleAnalytics />
        </head>
        <body className="min-h-screen relative font-inter" suppressHydrationWarning>
          <PostHogProvider>
            <script
              type="application/ld+json"
              dangerouslySetInnerHTML={{
                __html: JSON.stringify(PERSON_JSONLD)
              }}
            />
            <LivingSystemProvider />
            <PublicLayoutWrapper>{children}</PublicLayoutWrapper>
            <OracleRootTrigger />
          </PostHogProvider>
        </body>
      </html>
  );
}
