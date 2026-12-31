import Link from 'next/link';
import JsonLd from '@/components/JsonLd';
import PageHeader from '@/components/PageHeader';
import { SEO_PAGES } from '@/data/seo-pages';
import { servicesData } from '@/data/services';
import { metaFor, pageLd } from '@/lib/seo';

export const metadata = metaFor('/services');

const CATEGORIES = ['general-dentistry', 'preventive-dentistry', 'restorative-dentistry', 'cosmetic-dentistry', 'orthodontics', 'pediatric-dentistry'];

export default function Services() {
  return (
    <>
      <JsonLd data={pageLd('/services')} />
      <PageHeader path="/services" subtitle="Complete Care for Every Smile" />
      
      <section>
        <div className="container">
          <div className="row g-4">
            {servicesData.map((service, index) => (
              <div key={index} className="col-lg-3 col-md-6">
                <Link href={`/services/${service.slug}`} className="text-dark">
                  <div className="hover border-gray rounded-1 overflow-hidden h-100 d-flex flex-column bg-white">
                    <div className="relative overflow-hidden" style={{ height: '240px' }}>
                      <img 
                        src={service.mainImage} 
                        className="w-100 h-100 object-fit-cover wow scaleIn" 
                        alt="" loading={index > 3 ? 'lazy' : undefined}
                        style={{ objectFit: 'cover' }}
                      />
                    </div>
                    <div className="p-40 flex-grow-1 d-flex flex-column">
                      <div className="relative wow fadeInUp mt-2 flex-grow-1">
                        <h3 className="fs-24">{service.title}</h3>
                        <p className="fs-14 line-height-1-5 mb-0 text-wrap break-words">{service.shortDescription}</p>
                      </div>
                      <div className="mt-4 wow fadeInUp">
                        <span className="btn-main btn-sm fx-slide">
                          <span>Read more</span>
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-light">
        <div className="container">
          <h2>Browse by type of care</h2>
          <ul className="ul-check cols-2">
            {CATEGORIES.map((c) => (
              <li key={c}><Link href={`/services/${c}`}>{SEO_PAGES[`/services/${c}`].crumb}</Link></li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
