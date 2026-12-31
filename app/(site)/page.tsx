import HomeClient from '@/components/HomeClient';
import JsonLd from '@/components/JsonLd';
import { metaFor, pageLd } from '@/lib/seo';

export const metadata = metaFor('/');

export default function Home() {
  return (
    <>
      <JsonLd data={pageLd('/')} />
      <HomeClient />
    </>
  );
}
