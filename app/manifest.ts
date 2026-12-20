import type { MetadataRoute } from 'next';
import { DEFAULT_DESCRIPTION, SITE_NAME } from '@/lib/seo';

export const dynamic = 'force-static';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE_NAME,
    short_name: 'Noor Alzahra',
    description: DEFAULT_DESCRIPTION,
    start_url: '/',
    display: 'browser', // only the staff console is installable (public/crm.webmanifest)
    background_color: '#FFFFFF',
    theme_color: '#0F3A40',
    lang: 'en',
    categories: ['health', 'medical'],
    icons: [{ src: '/icon.png', sizes: 'any', type: 'image/png' }],
  };
}
