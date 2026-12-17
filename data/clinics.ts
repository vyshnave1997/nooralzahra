import type { Lang } from '@/lib/i18n';

/**
 * All Noor Alzahra clinics. Every clinic offers every care type below
 * (dentistry, GP / family doctor, laboratory and blood tests).
 *
 * TODO (clinic owner): clinic 3 (DIC) still needs its `address` and `mapUrl`; clinic 4 is a placeholder. Fill in `area`, `address`,
 * `mapUrl` and, if different, `phone`. While `address` is empty the site shows
 * "Address coming soon" and a call button instead of a map link.
 */

export type CareType = 'dental' | 'gp' | 'lab';

export const CARE_TYPES: CareType[] = ['dental', 'gp', 'lab'];

export interface Clinic {
  id: string;
  /** Brand name, shown as-is in every language. */
  name: string;
  /** Neighbourhood, per language. Empty string = not known yet. */
  area: Record<Lang, string>;
  /** Street address (shown in Latin script, left-to-right). Empty = not announced yet. */
  address: string;
  phone: string;
  whatsapp: string;
  email: string;
  mapUrl: string;
  image: string;
  care: CareType[];
  mapEmbedUrl?: string;
  /** Map coordinates, for search engines (structured data). */
  geo?: { lat: number; lng: number };
  instagramUrl?: string;
  isMain?: boolean;
  openingSoon?: boolean;
}

export const clinicsData: Clinic[] = [
  {
    id: 'al-ghubaiba',
    name: 'Noor Alzahra – Al Ghubaiba',
    area: { en: 'Al Ghubaiba, Al Fahidi', ar: 'الغبيبة، الفهيدي', hi: 'अल ग़ुबैबा, अल फ़हीदी', ml: 'അൽ ഗുബൈബ, അൽ ഫഹീദി', fr: 'Al Ghubaiba, Al Fahidi' },
    address: 'PR 183, 5th Floor 501, near Al Ghubaiba Metro Station, Al Souq Al Kabeer, Al Fahidi, Dubai',
    phone: '+971 56 296 8753',
    whatsapp: '971562968753',
    email: 'care@nooralzahra.com',
    mapUrl: 'https://maps.google.com/?q=Al+Ghubaiba+Metro+Station+Dubai',
    image: '/images/clinic/1.jpg',
    care: CARE_TYPES,
    isMain: true,
  },
  {
    id: 'deira',
    name: 'Noor Alzahra – Deira',
    area: { en: 'Al Daghaya, Deira', ar: 'الضغاية، ديرة', hi: 'अल दग़ाया, देइरा', ml: 'അൽ ദഗായ, ദെയ്റ', fr: 'Al Daghaya, Deira' },
    address: 'Al Sabkha Rd, Al Daghaya, Deira, Dubai',
    phone: '+971 56 296 8753',
    whatsapp: '971562968753',
    email: 'care@nooralzahra.com',
    mapUrl: 'https://share.google/qME7rEHmuKrSvJuvb',
    image: '/images/clinic/deira.webp',
    care: CARE_TYPES,
    mapEmbedUrl: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3607.9722208964913!2d55.30222!3d25.271519899999994!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3e5f43b93291ce8d%3A0x78badde7305f3a2d!2sNoor%20Al%20zahra%20dental%20clinic!5e0!3m2!1sen!2sae!4v1778531339370!5m2!1sen!2sae',
    instagramUrl: 'https://www.instagram.com/noor_alzahra_dental_clinic?igsh=c2l1NTcwMmx0bDlw',
    geo: { lat: 25.2715199, lng: 55.30222 }, // from the Google Maps embed above
  },
  {
    // TODO: add the street address and mapUrl (until then the site shows "Address coming soon").
    id: 'dic',
    name: 'Noor Alzahra – DIC',
    area: {
      en: 'Dubai Internet City',
      ar: 'مدينة دبي للإنترنت',
      hi: 'दुबई इंटरनेट सिटी',
      ml: 'ദുബായ് ഇന്റർനെറ്റ് സിറ്റി',
      fr: 'Dubai Internet City',
    },
    address: '',
    phone: '+971 56 296 8753',
    whatsapp: '971562968753',
    email: 'care@nooralzahra.com',
    mapUrl: '',
    image: '/images/clinic/dic.jpg',
    care: CARE_TYPES,
  },
  {
    // TODO: placeholder — the new clinic (with the in-house laboratory). Fill in its details
    // and set openingSoon to false on opening day.
    id: 'new-clinic',
    name: 'Noor Alzahra',
    area: { en: '', ar: '', hi: '', ml: '', fr: '' },
    address: '',
    phone: '+971 56 296 8753',
    whatsapp: '971562968753',
    email: 'care@nooralzahra.com',
    mapUrl: '',
    image: '/images/clinic/6.jpg',
    care: CARE_TYPES,
    openingSoon: true,
  },
];
