import GalleryClient from './GalleryClient';
import JsonLd from '@/components/JsonLd';
import { breadcrumbLd, pageMeta } from '@/lib/seo';

export const metadata = pageMeta({
  path: "/gallery",
  title: "Clinic Gallery & Smile Transformations",
  description: "Photos of Noor Alzahra’s clinics, equipment and patient smile transformations in Dubai.",
  keywords: ["dental clinic photos Dubai","smile makeover before and after Dubai"],
});

export default function GalleryPage() {
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Gallery', path: '/gallery' }])} />
      <GalleryClient />
    </>
  );
}
