import JsonLd from '@/components/JsonLd';
import { metaFor, pageLd } from '@/lib/seo';

export const metadata = metaFor('/about');

export default function AboutLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <JsonLd data={pageLd('/about')} />
      {children}
    </>
  );
}
