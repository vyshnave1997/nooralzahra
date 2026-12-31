import GalleryClient from './GalleryClient';
import JsonLd from '@/components/JsonLd';
import { metaFor, pageLd } from '@/lib/seo';

export const metadata = metaFor('/gallery');

export default function GalleryPage() {
  return (
    <>
      <JsonLd data={pageLd('/gallery')} />
      <GalleryClient />
    </>
  );
}
