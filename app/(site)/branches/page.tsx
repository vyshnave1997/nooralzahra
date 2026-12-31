import ClinicsPage from '@/components/ClinicsPage';
import JsonLd from '@/components/JsonLd';
import { metaFor, pageLd } from '@/lib/seo';

export const metadata = metaFor('/branches');

export default function Branches() {
  return (
    <>
      <JsonLd data={pageLd('/branches')} />
      <ClinicsPage />
    </>
  );
}
