import Link from 'next/link';
import JsonLd from '@/components/JsonLd';
import { servicesData } from '@/data/services';
import { breadcrumbLd, pageMeta } from '@/lib/seo';

export const metadata = pageMeta({
  path: "/services",
  title: "Dental & Medical Services in Dubai",
  description: "Hollywood smile, veneers, whitening, implants, braces and aligners, root canal, crowns, fillings, extractions, children’s dentistry, plus a GP and blood tests, at Noor Alzahra in Dubai.",
  keywords: ["dental services Dubai","dental treatments Dubai","dental clinic services Deira"],
});

export default function Services() {
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Services', path: '/services' }])} />
      <section id="subheader" className="bg-color-op-1 text-center">
        <div className="container relative z-2">
          <div className="row align-items-center">
            <div className="col-lg-12">
              <h1 className="wow fadeInUp">Our Services</h1>
              <h2 className="wow fadeInUp" data-wow-delay=".2s">Complete Care for Every Smile</h2>
              <div className="border-bottom my-3"></div>
              <ul className="crumb wow fadeInDown">
                <li><Link href="/">Home</Link></li>
                <li className="active">Our Services</li>
              </ul>
            </div>
          </div>
        </div>
      </section>
      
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
                        alt={service.title} 
                        style={{ objectFit: 'cover' }}
                      />
                    </div>
                    <div className="p-40 flex-grow-1 d-flex flex-column">
                      <div className="relative wow fadeInUp mt-2 flex-grow-1">
                        <h4>{service.title}</h4>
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
    </>
  );
}
