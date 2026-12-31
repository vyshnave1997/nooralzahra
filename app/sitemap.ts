import type { MetadataRoute } from 'next';
import { clinicsData } from '@/data/clinics';
import { dentistsData } from '@/data/dentists';
import { SEO_PAGES } from '@/data/seo-pages';
import { servicesData } from '@/data/services';
import { SITE_URL } from '@/lib/seo';

export const dynamic = 'force-static';

/** Date of the last real content change. Update it when page text changes; Google ignores dates that always say "today". */
const CONTENT_UPDATED = '2026-12-31';

/** Photos listed with their page (image search). */
const IMAGES: Record<string, string[]> = {
  '/dentists': dentistsData.map((d) => d.image),
  '/branches': clinicsData.map((c) => c.image),
  ...Object.fromEntries(servicesData.map((s) => [`/services/${s.slug}`, [s.mainImage]])),
};

/** /sitemap.xml: every indexable page in data/seo-pages.ts. */
export default function sitemap(): MetadataRoute.Sitemap {
  return Object.entries(SEO_PAGES)
    .filter(([, p]) => !p.noindex)
    .map(([path, p]) => {
      const images = IMAGES[path] || (p.image ? [p.image] : []);
      return {
        url: `${SITE_URL}${path === '/' ? '' : path}`,
        lastModified: CONTENT_UPDATED,
        ...(images.length ? { images: images.map((i) => `${SITE_URL}${encodeURI(i)}`) } : {}),
      };
    });
}
