import type { Metadata } from 'next';
import { clinicsData } from '@/data/clinics';
import type { Doctor } from '@/data/dentists';
import { doctorSlug } from '@/data/dentists';
import { servicesData, type ServiceData } from '@/data/services';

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
export const EMAIL = 'care@nooralzahra.com';
export const HOURS_TEXT = 'Every day, 10:00 AM – 10:30 PM';
export const OG_IMAGE = '/images/slider/1.jpg';
export const LOGO = '/images/logo/Noor-AlZahra.webp';
export const SOCIAL = [
  'https://www.instagram.com/nooralzahraclinic',
  'https://www.instagram.com/noor_alzahra_dental_clinic',
  'https://www.tiktok.com/@nooralzahramedical',
];
export const LANGS = ['en', 'ar', 'hi', 'ml', 'fr'] as const;
const LOCALES: Record<(typeof LANGS)[number], string> = { en: 'en_AE', ar: 'ar_AE', hi: 'hi_IN', ml: 'ml_IN', fr: 'fr_FR' };

export const DEFAULT_DESCRIPTION =
  'Dental and medical clinic in Dubai with clinics in Al Fahidi (near Al Ghubaiba Metro), Deira and Dubai Internet City. Hollywood smile, veneers, teeth whitening, implants, braces and aligners, root canal, children’s dentistry, plus a GP and blood tests. Open every day, 10 AM – 10:30 PM. Care in English, Arabic, Hindi, Malayalam and French.';

/** Site-wide search terms (English and Arabic, Dubai-focused). */
export const SITE_KEYWORDS = [
  'dental clinic Dubai', 'dentist in Dubai', 'best dental clinic in Dubai', 'affordable dentist Dubai',
  'family dentist Dubai', 'emergency dentist Dubai', 'dentist open late Dubai', 'dentist open every day Dubai',
  'dental clinic Deira', 'dentist Deira', 'dental clinic Al Fahidi', 'dentist Bur Dubai', 'dental clinic Al Souq Al Kabeer',
  'dentist near Al Ghubaiba Metro', 'dental clinic Al Daghaya', 'dentist near me Dubai',
  'dental clinic Dubai Internet City', 'dentist Dubai Internet City', 'dentist DIC Dubai', 'clinic in Dubai Internet City',
  'GP Dubai Internet City', 'doctor Dubai Internet City', 'dentist Al Sufouh', 'dentist near Dubai Media City', 'dentist Al Barsha',
  'Hollywood smile Dubai', 'veneers Dubai', 'smile makeover Dubai', 'teeth whitening Dubai',
  'dental implants Dubai', 'braces Dubai', 'clear aligners Dubai', 'orthodontist Dubai',
  'root canal treatment Dubai', 'pediatric dentist Dubai', 'kids dentist Dubai', 'teeth cleaning Dubai',
  'scaling and polishing Dubai', 'tooth extraction Dubai', 'wisdom tooth removal Dubai', 'dentures Dubai',
  'dental crowns Dubai', 'dental bridges Dubai', 'tooth filling Dubai', 'cosmetic dentistry Dubai',
  'general practitioner Dubai', 'GP clinic Deira', 'family doctor Dubai', 'blood test Dubai', 'blood test Deira',
  'medical laboratory Dubai', 'medical clinic Deira', 'female dentist Dubai', 'female doctor Dubai', 'lady doctor Dubai',
  'dentist open on weekends Dubai', 'walk-in dental clinic Dubai',
  'Arabic speaking dentist Dubai', 'Hindi speaking dentist Dubai', 'Malayalam speaking dentist Dubai', 'French speaking dentist Dubai',
  'Noor Alzahra', 'Noor Al Zahra dental clinic', 'Noor Alzahra clinic Dubai',
  'عيادة أسنان دبي', 'طبيب أسنان في دبي', 'عيادة أسنان ديرة', 'ابتسامة هوليود دبي', 'تبييض الأسنان دبي',
  'زراعة الأسنان دبي', 'تقويم الأسنان دبي', 'عيادة نور الزهراء', 'عيادة أسنان مدينة دبي للإنترنت', 'طبيب عام دبي', 'طبيبة أسنان دبي',
];

/** Extra search terms for each service page. */
export const SERVICE_KEYWORDS: Record<string, string[]> = {
  'dental-implants': ['dental implants Dubai', 'tooth implant cost Dubai', 'implant dentist Deira', 'missing teeth replacement Dubai', 'زراعة الأسنان دبي'],
  orthodontics: ['orthodontist Dubai', 'braces Dubai', 'clear aligners Dubai', 'Invisalign alternative Dubai', 'teeth straightening Dubai', 'تقويم الأسنان دبي'],
  'pediatric-dentistry': ['pediatric dentist Dubai', 'kids dentist Dubai', 'children’s dentist Deira', 'baby teeth check-up Dubai', 'طبيب أسنان أطفال دبي'],
  'hollywood-smile': ['Hollywood smile Dubai', 'Hollywood smile price Dubai', 'veneers Dubai', 'porcelain veneers Dubai', 'smile makeover Dubai', 'ابتسامة هوليود دبي'],
  'teeth-whitening': ['teeth whitening Dubai', 'professional teeth whitening Deira', 'laser teeth whitening Dubai', 'تبييض الأسنان دبي'],
  'scaling-polishing': ['teeth cleaning Dubai', 'scaling and polishing Dubai', 'dental cleaning Deira', 'gum care Dubai', 'تنظيف الأسنان دبي'],
  'root-canal-treatment': ['root canal treatment Dubai', 'root canal dentist Deira', 'tooth pain treatment Dubai', 'علاج العصب دبي'],
  'crowns-bridges': ['dental crowns Dubai', 'dental bridges Dubai', 'zirconia crowns Dubai', 'تيجان الأسنان دبي'],
  'tooth-filling': ['tooth filling Dubai', 'composite filling Dubai', 'cavity treatment Deira', 'حشو الأسنان دبي'],
  'tooth-extraction': ['tooth extraction Dubai', 'painless tooth removal Dubai', 'خلع الأسنان دبي'],
  'wisdom-tooth-removal': ['wisdom tooth removal Dubai', 'wisdom tooth extraction cost Dubai', 'خلع ضرس العقل دبي'],
  dentures: ['dentures Dubai', 'full dentures Dubai', 'partial dentures Dubai', 'طقم أسنان دبي'],
  'general-practitioner': ['general practitioner Dubai', 'GP clinic Deira', 'family doctor Dubai', 'walk-in clinic Deira', 'طبيب عام دبي'],
  laboratory: ['blood test Dubai', 'blood test Deira', 'medical laboratory Dubai', 'lab test near me Dubai', 'تحليل دم دبي'],
};

type PageMetaInput = {
  /** Page path, starting with "/". */
  path: string;
  title: string;
  description: string;
  keywords?: string[];
  image?: string;
  /** Leave out of search results (still crawlable). */
  noindex?: boolean;
  type?: 'website' | 'article';
  /** Use the title as-is, without the " | Noor Alzahra Dental Clinic Dubai" suffix. */
  absoluteTitle?: boolean;
};

/** Full metadata for a page: canonical URL, language alternates, Open Graph, Twitter card and keywords. */
export function pageMeta({ path, title, description, keywords = [], image = OG_IMAGE, noindex, type = 'website', absoluteTitle }: PageMetaInput): Metadata {
  const url = path === '/' ? '/' : path.replace(/\/$/, '');
  const languages: Record<string, string> = { 'x-default': url };
  for (const l of LANGS) languages[l] = l === 'en' ? url : `${url}?lang=${l}`;
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    keywords: [...new Set([...keywords, ...SITE_KEYWORDS])],
    alternates: { canonical: url, languages },
    openGraph: {
      type,
      url,
      title,
      description,
      siteName: SITE_NAME,
      locale: LOCALES.en,
      alternateLocale: LANGS.filter((l) => l !== 'en').map((l) => LOCALES[l]),
      images: [{ url: image, alt: title }],
    },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
    ...(noindex ? { robots: { index: false, follow: true } } : {}),
  };
}

/** Neighbourhoods the clinics serve (structured data and llms.txt). */
export const AREAS_SERVED = [
  'Al Fahidi', 'Bur Dubai', 'Al Souq Al Kabeer', 'Al Ghubaiba', 'Deira', 'Al Daghaya', 'Al Ras',
  'Dubai Internet City', 'Dubai Media City', 'Al Sufouh', 'Al Barsha', 'Dubai Marina',
];

// ---------------------------------------------------------------- JSON-LD
const abs = (p: string) => (p.startsWith('http') ? p : `${SITE_URL}${p}`);
export const ORG_ID = `${SITE_URL}/#organization`;

const openingHours = [
  {
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
    opens: '10:00',
    closes: '22:30',
  },
];

/** The clinic group and each clinic location (only clinics with a published address). */
export function organizationLd() {
  const locations = clinicsData
    .filter((c) => c.address)
    .map((c) => ({
      '@type': ['Dentist', 'MedicalClinic'],
      '@id': `${SITE_URL}/branches#${c.id}`,
      name: c.name,
      url: `${SITE_URL}/branches`,
      image: abs(c.image),
      telephone: c.phone,
      email: c.email,
      address: {
        '@type': 'PostalAddress',
        streetAddress: c.address,
        addressLocality: 'Dubai',
        addressRegion: 'Dubai',
        addressCountry: 'AE',
      },
      ...(c.mapUrl ? { hasMap: c.mapUrl } : {}),
      ...(c.geo ? { geo: { '@type': 'GeoCoordinates', latitude: c.geo.lat, longitude: c.geo.lng } } : {}),
      ...(c.instagramUrl ? { sameAs: [c.instagramUrl] } : {}),
      openingHoursSpecification: openingHours,
      medicalSpecialty: ['Dentistry', 'PrimaryCare'],
      availableLanguage: ['English', 'Arabic', 'Hindi', 'Malayalam', 'French'],
      priceRange: 'AED',
      parentOrganization: { '@id': ORG_ID },
    }));

  return {
    '@context': 'https://schema.org',
    '@type': ['MedicalOrganization', 'Dentist'],
    '@id': ORG_ID,
    name: SITE_NAME,
    alternateName: ['Noor Alzahra Clinic', 'Noor Al Zahra Dental Clinic', 'عيادة نور الزهراء'],
    url: SITE_URL,
    logo: abs(LOGO),
    image: abs(OG_IMAGE),
    description: DEFAULT_DESCRIPTION,
    telephone: PHONE,
    email: EMAIL,
    sameAs: SOCIAL,
    areaServed: [{ '@type': 'City', name: 'Dubai' }, ...AREAS_SERVED.map((name) => ({ '@type': 'Place', name: `${name}, Dubai` }))],
    knowsAbout: servicesData.map((x) => x.title),
    knowsLanguage: ['en', 'ar', 'hi', 'ml', 'fr'],
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Dental and medical services',
      itemListElement: servicesData.map((x) => ({
        '@type': 'Offer',
        itemOffered: { '@type': 'MedicalProcedure', name: x.title, url: `${SITE_URL}/services/${x.slug}` },
      })),
    },
    medicalSpecialty: ['Dentistry', 'PrimaryCare'],
    openingHoursSpecification: openingHours,
    priceRange: 'AED',
    address: locations[0]?.address,
    contactPoint: [
      {
        '@type': 'ContactPoint',
        telephone: PHONE,
        contactType: 'customer service',
        areaServed: 'AE',
        availableLanguage: ['English', 'Arabic', 'Hindi', 'Malayalam', 'French'],
      },
    ],
    department: locations,
  };
}

export function websiteLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    url: SITE_URL,
    name: SITE_NAME,
    inLanguage: ['en', 'ar', 'hi', 'ml', 'fr'],
    publisher: { '@id': ORG_ID },
  };
}

export function breadcrumbLd(items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: abs(it.path) })),
  };
}

export function faqLd(faqs: { question: string; answer: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: { '@type': 'Answer', text: f.answer },
    })),
  };
}

export function serviceLd(s: ServiceData) {
  return {
    '@context': 'https://schema.org',
    '@type': 'MedicalProcedure',
    '@id': `${SITE_URL}/services/${s.slug}#procedure`,
    name: s.title,
    description: s.shortDescription,
    url: `${SITE_URL}/services/${s.slug}`,
    image: abs(s.mainImage),
    howPerformed: s.procedure.join(' '),
    procedureType: s.category === 'medical' ? 'https://schema.org/DiagnosticProcedure' : 'https://schema.org/TherapeuticProcedure',
    provider: { '@id': ORG_ID },
  };
}

/** The doctors on /dentists, for search engines and AI assistants. */
export function teamLd(doctors: Doctor[]) {
  return {
    '@context': 'https://schema.org',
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
        description: d.bio.split('\n')[0].slice(0, 400),
        ...(d.certifications.length ? { knowsAbout: d.certifications } : {}),
        ...(d.qualification ? { hasCredential: d.qualification.split(' / ').map((q) => ({ '@type': 'EducationalOccupationalCredential', name: q })) } : {}),
        worksFor: { '@id': ORG_ID },
      },
    })),
  };
}
