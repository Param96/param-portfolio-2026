import { readArticle, readShelves } from "@/content/published";
import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import ReadershipTracker from "@/components/analytics/ReadershipTracker";
import BlogArticleActions from "@/components/blog/BlogArticleActions";
import { getPostHogClient } from "@/lib/posthog-server";
import { Metadata } from "next";
import { generateBlogPostingJsonLd, generateBreadcrumbJsonLd, socialImage } from "@/lib/seo";
import Breadcrumbs from "@/components/Breadcrumbs";
import { headings, readNext, shelve, toRead, wantsContents } from "@/content/stories";
import { worldColourCss } from "@/world/colours";
import Prose from "@/world/haven/Prose";
import Ribbon from "@/world/haven/Ribbon";
import { Particulars, Tags, Volume } from "@/world/haven/Shelves";
import Quillion from "@/world/quillion/Quillion";
import "@/world/world.css";
import "@/world/journey/journey.css";
import "@/world/castle/castle.css";
import "@/world/haven/haven.css";

export const revalidate = 60;

/** Every article is made ready when the site is built. One dated to appear later is made when it is first asked for. */
export async function generateStaticParams() {
  return (await readShelves()).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const resolvedParams = await params;
  const article = await readArticle(resolvedParams.slug);

  if (!article) notFound();

  const imageUrl = article.ogImageUrl || article.coverImageUrl;

  return {
    title: article.seo?.metaTitle || article.title,
    description: article.seo?.metaDescription?.trim() || article.summary?.trim() || `Read ${article.title}`,
    alternates: {
      canonical: `/blog/${resolvedParams.slug}`,
    },
    openGraph: {
      locale: "en_US",
      siteName: "Param Patel",
      title: `${article.seo?.metaTitle || article.title} | Param Patel`,
      description: article.seo?.metaDescription?.trim() || article.summary?.trim() || `Read ${article.title}`,
      url: `/blog/${resolvedParams.slug}`,
      type: "article",
      publishedTime: article.publishedAt,
      authors: ["Param Patel"],
      images: [imageUrl ? { url: imageUrl, alt: article.title } : socialImage("blog")],
    },
    twitter: {
      card: "summary_large_image",
      creator: "@param_230",
      title: `${article.seo?.metaTitle || article.title} | Param Patel`,
      description: article.seo?.metaDescription?.trim() || article.summary?.trim() || `Read ${article.title}`,
    }
  };
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const resolvedParams = await params;
  const article = await readArticle(resolvedParams.slug);

  if (!article) {
    notFound();
  }

  // Track article view server-side for a reliable count
  const posthog = getPostHogClient();
  posthog?.capture({
    distinctId: "anonymous",
    event: "article_viewed",
    properties: {
      article_id: article._id,
      article_title: article.title,
      article_type: "blog",
      article_slug: resolvedParams.slug,
      article_category: article.category,
    },
  });

  const story = shelve([article])[0];
  const next = readNext(article.relatedArticles, await readShelves(), resolvedParams.slug);
  const blocks = toRead(article.content, article.title), titles = headings(blocks), contents = [...titles.values()];

  const blogJsonLd = generateBlogPostingJsonLd({
    title: article.title,
    summary: article.summary,
    publishedAt: article.publishedAt,
    updatedAt: article._updatedAt,
    slug: resolvedParams.slug,
  });

  const breadcrumbsJsonLd = generateBreadcrumbJsonLd([
    { name: "Home", href: "/" },
    { name: "Blog", href: "/blog" },
    { name: article.title, href: `/blog/${resolvedParams.slug}` },
  ]);

  return (
    <div className="world j-journey h-woods relative">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify([blogJsonLd, breadcrumbsJsonLd]) }}
      />
      <style dangerouslySetInnerHTML={{ __html: worldColourCss }} />
      <Ribbon of="the-story" />
      <ReadershipTracker articleId={article._id} articleType="blog" />

      <div className="h-desk">
        <article id="the-story" className="h-page">
          <Breadcrumbs
            items={[
              { name: "Home", href: "/" },
              { name: "Blog", href: "/blog" },
              { name: "Article", href: `/blog/${resolvedParams.slug}` },
            ]}
          />
          <header>
            <h1>{article.title}</h1>
            {story && <Particulars story={story} />}
            {article.summary?.trim() && <p className="h-summary">{article.summary.trim()}</p>}
            {article.coverImageUrl && <Image src={article.coverImageUrl} alt={article.coverAlt || article.title} width={1400} height={700} sizes="(min-width: 860px) 680px, 90vw" priority />}
            {story && <Tags tags={story.tags} />}
            <BlogArticleActions articleId={article._id} articleTitle={article.title} />
          </header>
          {wantsContents(contents, article.tableOfContents) && (
            <nav className="h-contents" aria-labelledby="contents-heading">
              <h2 id="contents-heading">In this story</h2>
              <ol>{contents.map(({ id, text, deep }) => <li key={id} data-deep={deep || undefined}><a href={`#${id}`}>{text}</a></li>)}</ol>
            </nav>
          )}
          {blocks.length > 0 ? <Prose blocks={blocks} titles={titles} /> : <p className="h-prose">No content available for this article.</p>}
          <p className="h-end" aria-hidden="true">✦✦✦</p>
        </article>

        <aside className="h-after" aria-labelledby="after-heading">
          <h2 id="after-heading" className={next.length > 0 ? undefined : "sr-only"}>{next.length > 0 ? "Another story before you go?" : "After the story"}</h2>
          {next.length > 0 && <ul className="h-shelf">{next.map((other) => <li key={other.id}><Volume story={other} /></li>)}</ul>}
          <div className="h-asker"><Quillion greeting="A good ending. Curious about the mind behind it?" /></div>
          <Link href="/blog#stories" className="j-button">Back to the fire</Link>
        </aside>
      </div>
    </div>
  );
}
