import { Metadata } from "next";
import { descriptionOf, generateBreadcrumbJsonLd, pageMetadata, SITE_URL } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({ title: "Contact", description: descriptionOf("contact"), path: "/contact", image: "contact" });

export default function ContactLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const contactJsonLd = {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    name: "Contact Param Patel",
    description:
      "Get in touch with Param Patel for AI engineering collaborations, startup MVP development, and experimental systems.",
    url: `${SITE_URL}/contact`,
    mainEntity: {
      "@type": "Person",
      "@id": `${SITE_URL}/#person`,
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify([contactJsonLd, generateBreadcrumbJsonLd([{ name: "Home", href: "/" }, { name: "Contact", href: "/contact" }])]) }}
      />
      {children}
    </>
  );
}
