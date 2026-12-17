import ClinicsPage from '@/components/ClinicsPage';
import JsonLd from '@/components/JsonLd';
import { breadcrumbLd, pageMeta } from '@/lib/seo';

export const metadata = pageMeta({
  path: "/branches",
  title: "Our Clinics in Dubai: Al Fahidi, Deira & Dubai Internet City",
  description: "Noor Alzahra clinics in Dubai, each with dentistry, a General Practitioner (GP) and blood tests. Addresses, opening hours (every day, 10 AM – 10:30 PM) and directions.",
  keywords: ["dental clinic near Al Ghubaiba Metro","dental clinic Deira","GP clinic Deira","blood test Deira","dental clinic Dubai Internet City","clinic in DIC Dubai","GP Dubai Internet City"],
});

export default function Branches() {
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Our clinics', path: '/branches' }])} />
      <ClinicsPage />
    </>
  );
}
