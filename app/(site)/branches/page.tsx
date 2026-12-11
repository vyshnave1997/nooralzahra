import ClinicsPage from '@/components/ClinicsPage';
import { pageMeta } from '@/lib/seo';

export const metadata = pageMeta({
  path: "/branches",
  title: "Our Clinics in Dubai: Al Fahidi & Deira",
  description: "Noor Alzahra clinics in Dubai, each with dentistry, a General Practitioner (GP) and blood tests. Addresses, opening hours (every day, 10 AM – 10:30 PM) and directions.",
  keywords: ["dental clinic near Al Ghubaiba Metro","dental clinic Deira","GP clinic Deira","blood test Deira"],
});

export default function Branches() {
  return <ClinicsPage />;
}
