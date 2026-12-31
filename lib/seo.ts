import type { Metadata } from 'next';
import { clinicsData, type Clinic } from '@/data/clinics';
import type { Doctor } from '@/data/dentists';
import { doctorSlug } from '@/data/dentists';
import { SEO_PAGES } from '@/data/seo-pages';
import { servicesData, type ServiceData } from '@/data/services';
import { TREATMENT_GUIDES } from '@/data/treatment-guides';

/**
 * SEO settings shared by every page, the sitemap, robots.txt, llms.txt and the JSON-LD.
 * Set NEXT_PUBLIC_SITE_URL to the live address (no trailing slash) before building.
 */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://nooralzahra.ae').replace(/\/$/, '');
export const SITE_NAME = 'Noor Alzahra Dental Clinic';
export const BRAND = 'Noor Alzahra';
export const PHONE = '+971 56 296 8753';
export const PHONE_E164 = '+971562968753';
export const WHATSAPP = 'https://wa.me/971562968753';
export const EMAIL = 'care@nooralzahra.ae';
export const HOURS_TEXT = 'Every day, 10:00 AM – 10:30 PM';
export const OG_IMAGE = '/images/og-noor-alzahra.jpg';
export const LOGO = '/images/logo/Noor-AlZahra.webp';
export const SOCIAL = [
  'https://www.instagram.com/nooralzahraclinic',
  'https://www.instagram.com/noor_alzahra_dental_clinic',
  'https://www.facebook.com/nooralzahramedicalclinic',
  'https://www.tiktok.com/@nooralzahramedical',
];

export const DEFAULT_DESCRIPTION =
  'Dental and medical clinic in Dubai, with three clinics, including Al Fahidi (near Al Ghubaiba Metro) and Deira. Dentistry, a General Practitioner (GP) and blood tests at every clinic. Open every day, 10 AM – 10:30 PM.';

/** Page entry in data/seo-pages.ts; fails the build if a page has none. */
function entry(path: string) {
  const p = SEO_PAGES[path];
  if (!p) throw new Error(`No entry for ${path} in data/seo-pages.ts`);
  return p;
}

/**
 * Full metadata for a page: title, description, canonical URL, Open Graph and Twitter card.
 * There are no hreflang links: every language shares one URL (the text is switched in the browser),
 * and hreflang is only valid between separate URLs. Add it if /ar, /hi… routes are ever built.
 */
export function metaFor(path: string, type: 'website' | 'article' = 'website'): Metadata {
  const { title, description, image = OG_IMAGE, absoluteTitle, noindex } = entry(path);
  const social = absoluteTitle ? title : `${title} | ${BRAND}`;
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: { type, url: path, title: social, description, siteName: SITE_NAME, locale: 'en_AE', images: [{ url: image, alt: entry(path).h1 }] },
    twitter: { card: 'summary_large_image', title: social, description, images: [image] },
    ...(noindex ? { robots: { index: false, follow: true } } : {}),
  };
}

/** Breadcrumb from the homepage down to this page. */
export function trail(path: string): { name: string; path: string }[] {
  const p = entry(path);
  if (path === '/') return [{ name: p.crumb, path }];
  return [...trail(p.parent || '/'), { name: p.crumb, path }];
}

/** Neighbourhoods of the clinics with a confirmed location (structured data and llms.txt). */
export const AREAS_SERVED = ['Al Fahidi', 'Bur Dubai', 'Al Souq Al Kabeer', 'Al Ghubaiba', 'Deira', 'Al Daghaya'];

// ---------------------------------------------------------------- JSON-LD
const abs = (p: string) => (p.startsWith('http') ? p : `${SITE_URL}${encodeURI(p)}`);
export const ORG_ID = `${SITE_URL}/#organization`;
const SITE_ID = `${SITE_URL}/#website`;

const openingHours = [
  {
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
    opens: '10:00',
    closes: '22:30',
  },
];

export const clinicLdId = (id: string) => `${SITE_URL}/branches#${id}`;

/** One clinic location. Every fact here is also visible on /branches. */
function clinicLd(c: Clinic) {
  return {
    '@type': ['Dentist', 'MedicalClinic'],
    '@id': clinicLdId(c.id),
    name: c.name,
    url: `${SITE_URL}${c.page ? `/branches/${c.id}` : `/branches#${c.id}`}`,
    image: abs(c.image),
    telephone: c.phone,
    email: c.email,
    address: { '@type': 'PostalAddress', streetAddress: c.address, addressLocality: 'Dubai', addressRegion: 'Dubai', addressCountry: 'AE' },
    ...(c.mapUrl ? { hasMap: c.mapUrl } : {}),
    ...(c.geo ? { geo: { '@type': 'GeoCoordinates', latitude: c.geo.lat, longitude: c.geo.lng } } : {}),
    ...(c.instagramUrl ? { sameAs: [c.instagramUrl.split('?')[0]] } : {}),
    openingHoursSpecification: openingHours,
    medicalSpecialty: ['https://schema.org/Dentistry', 'https://schema.org/PrimaryCare'],
    parentOrganization: { '@id': ORG_ID },
  };
}

/** The clinic group, its locations (only those with a published address) and the website. On every public page. */
export function siteLd() {
  const clinics = clinicsData.filter((c) => c.address && !c.openingSoon);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'MedicalOrganization',
        '@id': ORG_ID,
        name: SITE_NAME,
        alternateName: ['Noor Alzahra Clinic', 'Noor Al Zahra Dental Clinic', 'عيادة نور الزهراء'],
        url: `${SITE_URL}/`,
        logo: { '@type': 'ImageObject', '@id': `${SITE_URL}/#logo`, url: abs(LOGO), caption: SITE_NAME },
        image: abs(OG_IMAGE),
        description: DEFAULT_DESCRIPTION,
        telephone: PHONE,
        email: EMAIL,
        sameAs: SOCIAL,
        areaServed: { '@type': 'City', name: 'Dubai' },
        contactPoint: {
          '@type': 'ContactPoint',
          telephone: PHONE,
          contactType: 'customer service',
          areaServed: 'AE',
          availableLanguage: ['English', 'Arabic', 'Hindi', 'Malayalam', 'French'],
        },
        department: clinics.map((c) => ({ '@id': clinicLdId(c.id) })),
      },
      ...clinics.map(clinicLd),
      { '@type': 'WebSite', '@id': SITE_ID, url: `${SITE_URL}/`, name: SITE_NAME, alternateName: BRAND, inLanguage: 'en', publisher: { '@id': ORG_ID } },
    ],
  };
}

/** The page itself and its breadcrumb, linked to the website and the clinic. `extra` adds or overrides properties. */
export function pageLd(path: string, extra: object = {}) {
  const p = entry(path);
  const url = `${SITE_URL}${path}`;
  const crumbs = trail(path);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': p.schema || 'WebPage',
        '@id': `${url}#webpage`,
        url,
        name: p.h1,
        description: p.description,
        inLanguage: 'en',
        isPartOf: { '@id': SITE_ID },
        about: { '@id': ORG_ID },
        primaryImageOfPage: { '@type': 'ImageObject', url: abs(p.image || OG_IMAGE) },
        ...(crumbs.length > 1 ? { breadcrumb: { '@id': `${url}#breadcrumb` } } : {}),
        ...extra,
      },
      ...(crumbs.length > 1
        ? [{
            '@type': 'BreadcrumbList',
            '@id': `${url}#breadcrumb`,
            itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: abs(c.path) })),
          }]
        : []),
    ],
  };
}

/** Question list for the /faq page only. Google no longer shows FAQ results (May 2026), so other pages don't repeat it. */
export const faqEntities = (faqs: { question: string; answer: string }[]) =>
  faqs.map((f) => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: f.answer } }));

/** A treatment page: the page, its breadcrumb and the service; dental treatments are also described as a procedure. */
export function servicePageLd(s: ServiceData) {
  const path = `/services/${s.slug}`;
  const url = `${SITE_URL}${path}`;
  const medical = s.category === 'medical';
  const service = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    '@id': `${url}#service`,
    name: SEO_PAGES[path].crumb,
    serviceType: s.title,
    description: s.shortDescription,
    url,
    image: abs(s.mainImage),
    provider: { '@id': ORG_ID },
    areaServed: { '@type': 'City', name: 'Dubai' },
  };
  const procedure = {
    '@type': 'MedicalProcedure',
    '@id': `${url}#procedure`,
    name: SEO_PAGES[path].crumb,
    description: TREATMENT_GUIDES[s.slug].answer,
    howPerformed: s.procedure.join('. '),
    followup: TREATMENT_GUIDES[s.slug].aftercare.join('. '),
  };
  return [
    pageLd(path, {
      '@type': 'MedicalWebPage',
      about: medical ? { '@id': `${url}#service` } : procedure,
      mainEntity: { '@id': `${url}#service` },
      primaryImageOfPage: { '@type': 'ImageObject', url: abs(s.mainImage) },
    }),
    service,
  ];
}

/** Degrees from a doctor's qualification line (which also repeats job titles and courses still in progress). */
export const degreesOf = (q: string) => q.split(' / ').filter((x) => /^(Bachelor|Master)/.test(x));

/** The doctors on /dentists, for search engines and AI assistants. */
export function teamLd(doctors: Doctor[]) {
  return {
    '@type': 'ItemList',
    name: `Doctors at ${SITE_NAME}`,
    itemListElement: doctors.map((d, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      item: {
        '@type': 'Person',
        '@id': `${SITE_URL}/dentists#${doctorSlug(d.name)}`,
        name: d.name,
        jobTitle: d.role,
        image: abs(d.image),
        url: `${SITE_URL}/dentists#${doctorSlug(d.name)}`,
        description: d.bio.split('\n')[0],
        ...(degreesOf(d.qualification).length
          ? { hasCredential: degreesOf(d.qualification).map((name) => ({ '@type': 'EducationalOccupationalCredential', credentialCategory: 'degree', name })) }
          : {}),
        worksFor: { '@id': ORG_ID },
      },
    })),
  };
}
