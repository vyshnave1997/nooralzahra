import JsonLd from '@/components/JsonLd';
import { breadcrumbLd, pageMeta } from '@/lib/seo';

export const metadata = pageMeta({
  path: '/about',
  title: 'About Noor Alzahra Dental Clinic, Dubai',
  description: 'Noor Alzahra is a family-run dental and medical clinic in Dubai, near Al Ghubaiba Metro in Al Fahidi and in Deira. Our dentists, GP and laboratory care for patients in English, Arabic, Hindi, Malayalam and French.',
  keywords: ['about Noor Alzahra', 'dental clinic in Bur Dubai', 'multilingual dentist Dubai'],
});

export default function AboutLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'About us', path: '/about' }])} />
      {children}
    </>
  );
}
