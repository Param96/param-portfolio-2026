import { PRIVACY_APPROVED, TERMS_APPROVED } from '@/content/terms';
import { MetadataRoute } from 'next';
import { readReports, readShelves, readArticle, readTravels } from '@/content/published';
import { SITE_URL } from '@/lib/seo';

export const revalidate = 60;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = SITE_URL;

  const documents = [
    ...await Promise.all((await readShelves()).map(async ({ slug }) => ({ type: 'blog', slug, _updatedAt: (await readArticle(slug))?._updatedAt }))),
    ...(await readTravels()).map(({ slug, updatedAt }) => ({ type: 'blog/travels', slug, _updatedAt: updatedAt })),
    ...(await readReports()).map(({ slug, updatedAt }) => ({ type: 'research', slug, _updatedAt: updatedAt })),
  ];

  const staticRoutes = [
    { route: '', priority: 1.0, changeFrequency: 'weekly' as const },
    { route: '/projects', priority: 0.8, changeFrequency: 'weekly' as const },
    { route: '/research', priority: 0.8, changeFrequency: 'weekly' as const },
    { route: '/blog', priority: 0.8, changeFrequency: 'daily' as const },
    { route: '/ai-lab', priority: 0.7, changeFrequency: 'monthly' as const },
    { route: '/contact', priority: 0.6, changeFrequency: 'monthly' as const },
    ...(PRIVACY_APPROVED ? [{ route: '/privacy', priority: 0.2, changeFrequency: 'yearly' as const }] : []),
    ...(TERMS_APPROVED ? [{ route: '/terms', priority: 0.2, changeFrequency: 'yearly' as const }] : []),
  ].map((item) => ({
    url: `${baseUrl}${item.route}`,
    changeFrequency: item.changeFrequency,
    priority: item.priority,
  }));

  const dynamicRoutes = documents
    .filter((document) => /^[a-zA-Z0-9_-]+$/.test(document.slug))
    .map((document) => ({
      url: `${baseUrl}/${document.type}/${document.slug}`,
      ...(document._updatedAt && Number.isFinite(Date.parse(document._updatedAt))
        ? { lastModified: new Date(document._updatedAt).toISOString() }
        : {}),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    }));

  return Array.from(new Map([...staticRoutes, ...dynamicRoutes].map((entry) => [entry.url, entry])).values());
}
