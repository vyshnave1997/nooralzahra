import type { MetadataRoute } from 'next';
import { clinicsData } from '@/data/clinics';
import { dentistsData } from '@/data/dentists';
import { servicesData } from '@/data/services';
import { LANGS, OG_IMAGE, SITE_URL } from '@/lib/seo';

export const dynamic = 'force-static';

type Entry = { path: string; priority: number; changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency']; images?: string[] };

const img = (p: string) => `${SITE_URL}${encodeURI(p)}`;
/** Photos listed with their page (image search). */
const PAGE_IMAGES: Record<string, string[]> = {
  '/': [OG_IMAGE],
  '/dentists': dentistsData.map((d) => d.image),
  '/branches': clinicsData.map((c) => c.image),
};

const PAGES: Entry[] = [
  { path: '/', priority: 1, changeFrequency: 'weekly' },
  { path: '/services', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/branches', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/contact', priority: 0.8, changeFrequency: 'yearly' },
  { path: '/dentists', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/about', priority: 0.7, changeFrequency: 'yearly' },
  { path: '/services/cosmetic-dentistry', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/services/general-dentistry', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/services/orthodontics', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/services/pediatric-dentistry', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/services/preventive-dentistry', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/services/restorative-dentistry', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/faq', priority: 0.6, changeFrequency: 'monthly' },
  { path: '/testimonials', priority: 0.6, changeFrequency: 'monthly' },
  { path: '/gallery', priority: 0.5, changeFrequency: 'monthly' },
  { path: '/blog', priority: 0.5, changeFrequency: 'weekly' },
  { path: '/blog/single', priority: 0.4, changeFrequency: 'yearly' },
];

/** /sitemap.xml: every public page, with its language versions (?lang=xx). */
export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  const entries: Entry[] = [
    ...PAGES,
    ...servicesData.map((s) => ({ path: `/services/${s.slug}`, priority: 0.9, changeFrequency: 'monthly' as const, images: [s.mainImage] })),
  ];
  return entries.map(({ path, priority, changeFrequency, images }) => {
    const url = `${SITE_URL}${path === '/' ? '' : path}`;
    const languages = Object.fromEntries(LANGS.map((l) => [l, l === 'en' ? url || SITE_URL : `${url || SITE_URL}?lang=${l}`]));
    const photos = (images || PAGE_IMAGES[path] || []).filter(Boolean).map(img);
    return { url: url || SITE_URL, lastModified, changeFrequency, priority, alternates: { languages }, ...(photos.length ? { images: photos } : {}) };
  });
}
