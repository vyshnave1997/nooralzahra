import Link from 'next/link';
import JsonLd from '@/components/JsonLd';
import PageHeader from '@/components/PageHeader';
import { SEO_PAGES } from '@/data/seo-pages';
import { TREATMENT_GUIDES } from '@/data/treatment-guides';
import { metaFor, pageLd } from '@/lib/seo';

export const metadata = metaFor('/blog');

/** Articles, newest first. Add the page under app/(site)/blog/, its entry in data/seo-pages.ts and its path here. */
const POSTS = [{ path: '/blog/tips-for-healthy-teeth', image: '/images/blog/l1-900.webp' }];

export default function Blog() {
  return (
    <>
      <JsonLd data={pageLd('/blog')} />
      <PageHeader path="/blog" />
      <section>
        <div className="container">
          <div className="row g-4 gx-5">
            {POSTS.map((p) => (
              <div className="col-lg-5" key={p.path}>
                <Link href={p.path}>
                  <img src={p.image} className="rounded-1 w-100" alt="" />
                  <h2 className="pt-4 fs-32">{SEO_PAGES[p.path].h1}</h2>
                </Link>
                <p>{SEO_PAGES[p.path].description}</p>
              </div>
            ))}
            <div className="col-lg-7">
              <h2 className="fs-32">Treatment guides</h2>
              <p>Each guide has a short answer, who the treatment suits, its limits and risks, aftercare and sources.</p>
              <ul className="ul-check cols-2">
                {Object.keys(TREATMENT_GUIDES).map((slug) => (
                  <li key={slug}><Link href={`/services/${slug}`}>{SEO_PAGES[`/services/${slug}`].crumb}</Link></li>
                ))}
              </ul>
              <p>Looking for a quick answer? See our <Link href="/faq">dental questions and answers</Link>.</p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
