import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Breadcrumbs from "@/components/Breadcrumbs";
import { readTravels } from "@/content/published";
import { photosOf, where } from "@/content/travels";
import { AUTHOR_NAME, generateBreadcrumbJsonLd, SITE_NAME, SITE_URL } from "@/lib/seo";
import { worldColourCss } from "@/world/colours";
import Album from "@/world/haven/Album";
import { Postcard } from "@/world/haven/Travels";
import Quillion from "@/world/quillion/Quillion";
import "@/world/world.css";
import "@/world/journey/journey.css";
import "@/world/castle/castle.css";
import "@/world/haven/haven.css";

export const revalidate = 3600;
type Given = { params: Promise<{ slug: string }> };
const find = async ({ params }: Given) => { const { slug } = await params; return (await readTravels()).find((journey) => journey.slug === slug) ?? notFound(); };

export async function generateStaticParams() {
  return (await readTravels()).map(({ slug }) => ({ slug }));
}

/** Shared links want a picture about 1200 wide, so the full photograph is never sent for one. */
const shared = (src: string) => (src.startsWith("/media/") ? `/_next/image?url=${encodeURIComponent(src)}&w=1200&q=75` : src);
export async function generateMetadata(given: Given): Promise<Metadata> {
  const journey = await find(given), { seo, slug, cover } = journey, title = seo?.metaTitle || journey.title, description = seo?.metaDescription || journey.intro, picture = seo?.image ?? cover;
  const images = [{ url: shared(picture.src), alt: picture.alt }], full = `${title} | ${SITE_NAME}`, url = `/blog/travels/${slug}`;
  return { title, description, alternates: { canonical: url }, openGraph: { type: "article", locale: "en_US", siteName: SITE_NAME, url, title: full, description, images }, twitter: { card: "summary_large_image", creator: "@param_230", title: full, description, images } };
}

export default async function JourneyPage(given: Given) {
  const journey = await find(given), url = `${SITE_URL}/blog/travels/${journey.slug}`, others = (await readTravels()).filter(({ slug }) => slug !== journey.slug).slice(0, 2);
  const gallery = {
    "@context": "https://schema.org", "@type": "ImageGallery", name: journey.title, description: journey.intro, url, author: { "@id": `${SITE_URL}/#person` }, contentLocation: { "@type": "Place", name: where(journey) }, ...(journey.updatedAt && { dateModified: journey.updatedAt }),
    image: photosOf(journey).slice(0, 30).map(({ src, alt, caption, width, height }) => ({ "@type": "ImageObject", contentUrl: `${SITE_URL}${src}`, name: caption ?? alt, width, height, creditText: AUTHOR_NAME })),
  };
  return (
    <div className="world j-journey h-woods relative">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify([gallery, generateBreadcrumbJsonLd([{ name: "Home", href: "/" }, { name: "Blog", href: "/blog" }, { name: journey.title, href: `/blog/travels/${journey.slug}` }])]).replace(/</g, "\\u003c") }} />
      <style dangerouslySetInnerHTML={{ __html: worldColourCss }} />
      <div className="h-desk">
        <article className="h-page a-page">
          <Breadcrumbs items={[{ name: "Home", href: "/" }, { name: "Blog", href: "/blog" }, { name: "Travels", href: "/blog#travels" }]} />
          <Album journey={journey} />
          <p className="h-end" aria-hidden="true">✦✦✦</p>
        </article>
        <aside className="h-after a-more" aria-labelledby="after-heading">
          <h2 id="after-heading" className={others.length ? undefined : "sr-only"}>{others.length ? "Another road to follow?" : "After the journey"}</h2>
          {others.length > 0 && <ul className="a-cards">{others.map((other) => <li key={other.id}><Postcard card={other} /></li>)}</ul>}
          <div className="h-asker"><Quillion greeting="A fine journey. Curious about the traveller?" /></div>
          <Link href="/blog#travels" className="j-button">Back to the journal</Link>
        </aside>
      </div>
    </div>
  );
}
