import type { Lang } from '@/lib/i18n';

/**
 * All Noor Alzahra clinics. Every clinic offers every care type below
 * (dentistry, GP / family doctor, laboratory and blood tests).
 *
 * While a clinic's `address` is empty the site shows "Address coming soon" and a call button instead of a map link.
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
  /** Details for the clinic's own page at /branches/<id>. Also add the page to data/seo-pages.ts. */
  page?: {
    /** Link text and short place name, e.g. "Deira". */
    linkText: string;
    intro: string;
    gettingHere: string;
    imageAlt: string;
    /** Medical director(s) of this clinic (doctorSlug from data/dentists.ts). */
    doctors: string[];
  };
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
    email: 'care@nooralzahra.ae',
    mapUrl: 'https://maps.google.com/?q=Al+Ghubaiba+Metro+Station+Dubai',
    image: '/images/clinic/noor-alzahra-al-ghubaiba-treatment-room.webp',
    care: CARE_TYPES,
    isMain: true,
    mapEmbedUrl: 'https://maps.google.com/maps?q=Al%20Ghubaiba%20Metro%20Station,%20Al%20Souq%20Al%20Kabeer,%20Dubai&t=&z=15&ie=UTF8&iwloc=&output=embed',
    page: {
      linkText: 'Al Ghubaiba',
      intro: 'This is our main clinic, on the 5th floor near Al Ghubaiba Metro Station, in the Al Fahidi area of old Dubai. You can see a dentist or a GP and have a blood test here, seven days a week until 10:30 PM.',
      gettingHere: 'The clinic is on the 5th floor, close to Al Ghubaiba Metro Station.',
      imageAlt: 'Dental treatment room at Noor Alzahra, Al Ghubaiba',
      doctors: ['dr-arya-n-s'],
    },
  },
  {
    id: 'deira',
    name: 'Noor Alzahra – Deira',
    area: { en: 'Al Daghaya, Deira', ar: 'الضغاية، ديرة', hi: 'अल दग़ाया, देइरा', ml: 'അൽ ദഗായ, ദെയ്റ', fr: 'Al Daghaya, Deira' },
    address: 'Al Sabkha Rd, Al Daghaya, Deira, Dubai',
    phone: '+971 52 719 6363',
    whatsapp: '971527196363',
    email: 'care@nooralzahra.ae',
    mapUrl: 'https://share.google/qME7rEHmuKrSvJuvb',
    image: '/images/clinic/deira.webp',
    care: CARE_TYPES,
    mapEmbedUrl: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3607.9722208964913!2d55.30222!3d25.271519899999994!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3e5f43b93291ce8d%3A0x78badde7305f3a2d!2sNoor%20Al%20zahra%20dental%20clinic!5e0!3m2!1sen!2sae!4v1778531339370!5m2!1sen!2sae',
    instagramUrl: 'https://www.instagram.com/noor_alzahra_dental_clinic?igsh=c2l1NTcwMmx0bDlw',
    page: {
      linkText: 'Deira',
      intro: 'Our Deira clinic is on Al Sabkha Road in Al Daghaya, one of Dubai’s oldest trading districts. It is open every day until 10:30 PM, so you can come after work or at the weekend for dental care, a GP visit or a blood test.',
      gettingHere: 'It is on Al Sabkha Road; use the map on this page for directions.',
      imageAlt: 'Reception desk at the Noor Alzahra clinic in Deira',
      doctors: [],
    },
    geo: { lat: 25.2715199, lng: 55.30222 }, // from the Google Maps embed above
  },
  {
    // TODO: the Google listing places this clinic in Dubai International City, but `area` and the page texts say Internet City. Confirm with the owner,
    // then correct the name everywhere, and give this clinic a `page` and an entry in data/seo-pages.ts.
    id: 'dic',
    name: 'Noor Alzahra – DIC',
    area: {
      en: 'Dubai Internet City',
      ar: 'مدينة دبي للإنترنت',
      hi: 'दुबई इंटरनेट सिटी',
      ml: 'ദുബായ് ഇന്റർനെറ്റ് സിറ്റി',
      fr: 'Dubai Internet City',
    },
    address: 'Al Warsan First, Dubai International City, Dubai',
    phone: '+971 58 562 7474',
    whatsapp: '971585627474',
    email: 'care@nooralzahra.ae',
    mapUrl: 'https://share.google/MFFWeiQOFeZhiafml',
    mapEmbedUrl: 'https://www.google.com/maps?q=25.1700821,55.3965424&z=16&hl=en&output=embed',
    geo: { lat: 25.1700821, lng: 55.3965424 }, // from the Google Maps listing
    image: '/images/clinic/noor-alzahra-clinic-entrance.webp',
    care: CARE_TYPES,
  },
];
