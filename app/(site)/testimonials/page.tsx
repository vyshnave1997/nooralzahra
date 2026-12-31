import JsonLd from '@/components/JsonLd';
import PageHeader from '@/components/PageHeader';
import en from '@/lib/i18n/en';
import { metaFor, pageLd } from '@/lib/seo';

export const metadata = metaFor('/testimonials');

/** Same quotes as the homepage. Hidden from search (`noindex` in data/seo-pages.ts) until verified reviews replace them. */
export default function Testimonials() {
  return (
    <>
      <JsonLd data={pageLd('/testimonials')} />
      <PageHeader path="/testimonials" />
      <section>
        <div className="container">
          <div className="row g-4 justify-content-center">
            {en.testimonials.items.map((q) => (
              <div className="col-md-6" key={q.name}>
                <figure className="p-40 bg-light rounded-1 h-100 mb-0">
                  <blockquote>{q.text}</blockquote>
                  <figcaption className="fw-bold">{q.name}</figcaption>
                </figure>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
