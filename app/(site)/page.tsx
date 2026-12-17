import HomeClient from '@/components/HomeClient';
import JsonLd from '@/components/JsonLd';
import en from '@/lib/i18n/en';
import { faqLd } from '@/lib/seo';
import { DEFAULT_DESCRIPTION, pageMeta } from '@/lib/seo';

export const metadata = pageMeta({
  path: "/",
  title: "Noor Alzahra Dental Clinic Dubai | Dentist & GP in Deira, Al Fahidi & Dubai Internet City",
  description: DEFAULT_DESCRIPTION,
  absoluteTitle: true,
});

export default function Home() {
  return (
    <>
      <JsonLd data={faqLd(en.faq.items.map((f) => ({ question: f.q, answer: f.a })))} />
      <HomeClient />
    </>
  );
}
