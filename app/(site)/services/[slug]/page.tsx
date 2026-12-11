import Link from 'next/link';
import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { servicesData } from '@/data/services';
import JsonLd from '@/components/JsonLd';
import { SERVICE_KEYWORDS, breadcrumbLd, faqLd, pageMeta, serviceLd } from '@/lib/seo';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const service = servicesData.find((s) => s.slug === slug);

  if (!service) {
    return {
      title: "Service Not Found",
    };
  }

  return pageMeta({
    path: `/services/${service.slug}`,
    title: `${service.title} in Dubai`,
    description: `${service.shortDescription} ${service.heroDescription}`.slice(0, 300).replace(/\s+\S*$/, '') ,
    keywords: SERVICE_KEYWORDS[service.slug] || [],
    image: service.mainImage,
  });
}

export function generateStaticParams() {
  return servicesData.map((service) => ({
    slug: service.slug,
  }));
}

export default async function ServicePage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params;
  const service = servicesData.find((s) => s.slug === slug);

  if (!service) {
    notFound();
  }

  return (
    <>
      <JsonLd
        data={[
          serviceLd(service),
          ...(service.faqs.length ? [faqLd(service.faqs)] : []),
          breadcrumbLd([
            { name: 'Home', path: '/' },
            { name: 'Services', path: '/services' },
            { name: service.title, path: `/services/${service.slug}` },
          ]),
        ]}
      />
      <section id="subheader" className="bg-color-op-1 text-center">
        <div className="container relative z-2">
          <div className="row align-items-center">
            <div className="col-lg-12">
              <h1 className="wow fadeInUp">{service.title}</h1>
              <div className="border-bottom my-3"></div>
              <ul className="crumb wow fadeInDown">
                <li><Link href="/">Home</Link></li>
                <li><Link href="/services">Services</Link></li>
                <li className="active">{service.title}</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section>
        <div className="container">
          <div className="row g-4 align-items-center">
            <div className="col-lg-7">
              <div className="relative">
                <div className="w-100 pe-md-5 pb-md-5 wow scaleIn">
                  <img src={service.mainImage} className="w-100 rounded-1 mobile-100vw" alt={service.title} />
                </div>
                <div className="bg-color rounded-1 text-light w-50 p-4 abs end-0 bottom-0 z-2 soft-shadow wow scaleIn d-none d-md-block" data-wow-delay=".2s">
                  <i className="fa fa-quote-left fs-32 abs"></i>
                  <h4 className="ps-50">{service.shortDescription}</h4>
                </div>
              </div>
            </div>
            <div className="col-lg-5">
              <div className="ps-lg-3">
                <div className="subtitle id-color wow fadeInUp" data-wow-delay=".2s">{service.title}</div>
                <h2 className="wow fadeInUp" data-wow-delay=".4s">{service.heroHeading}</h2>
                <p className="mb-0 wow fadeInUp" data-wow-delay=".6s">{service.heroDescription}</p>
                
                <div className="spacer-20"></div>
                <h4 className="wow fadeInUp" data-wow-delay=".8s">{service.aboutHeading}</h4>
                <p className="mb-0 wow fadeInUp" data-wow-delay="1s">{service.aboutDescription}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-dark text-light">
        <div className="container">
          <div className="row g-4">
            <div className="col-lg-5">
              <div className="subtitle id-color wow fadeInUp" data-wow-delay=".0s">Why Choose Us</div>
              <h2 className="wow fadeInUp" data-wow-delay=".2s">Why Choose Our {service.title} Services?</h2>
            </div>

            <div className="col-lg-7">
              <ul className="ul-check fs-500">
                {service.whyChooseUs.map((reason, index) => (
                  <li key={index}>{reason}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section>
        <div className="container">
          <div className="row g-4 justify-content-center">
            <div className="col-lg-8 text-center">
              <div className="subtitle wow fadeInUp mb-3">Key Benefits</div>
              <h2 className="wow fadeInUp" data-wow-delay=".2s">Benefits of {service.title}</h2>
            </div>
          </div>

          <div className="row g-4">
            {service.keyBenefits.map((benefit, index) => (
              <div key={index} className="col-lg-4 col-md-6">
                <div className="border-gray p-40 h-100 rounded-1">
                  <div className="relative wow fadeInUp">
                    <h4>Benefit {index + 1}</h4>
                    <p className="mb-0">{benefit}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="spacer-single"></div>

          <div className="row g-4 justify-content-center mt-5">
            <div className="col-lg-8 text-center">
              <div className="subtitle wow fadeInUp mb-3">Treatment Process</div>
              <h2 className="wow fadeInUp" data-wow-delay=".2s">Our Step-by-Step Procedure</h2>
            </div>
          </div>

          <div className="row g-4 justify-content-center">
             {service.procedure.map((step, index) => (
              <div key={index} className="col-lg-4 col-md-6">
                <div className="hover h-100">
                  <div className="p-40 rounded-1 border h-100 text-center wow fadeInUp" data-wow-delay={`${0.2 * index}s`}>
                    <div className="d-flex align-items-center justify-content-center bg-color id-bg rounded-circle mx-auto mb-4" style={{ width: '70px', height: '70px' }}>
                      <span className="fs-28 fw-bold text-white">{index + 1}</span>
                    </div>
                    <h4>Step {index + 1}</h4>
                    <p className="mb-0">{step}</p>
                  </div>
                </div>
              </div>
             ))}
          </div>

        </div>
      </section>

      <section className="bg-color-op-2 no-top no-bottom overflow-hidden">
        <div className="container-fluid position-relative half-fluid">
          <div className="container">
            <div className="row">
              {/* Image */}
              <div className="col-lg-6 position-lg-absolute left-half h-100">
                <div className="image" style={{ backgroundImage: `url(${service.quoteImage})`, backgroundPosition: 'center', backgroundSize: 'cover' }}></div>
              </div>
              {/* Text */}
              <div className="col-lg-5 offset-lg-7">
                <div className="py-5 my-5">
                  <div className="owl-single-dots owl-carousel owl-theme">
                    {service.testimonials?.map((t, index) => (
                      <div className="item" key={index}>
                        <i className="icofont-quote-left id-color fs-40 mb-4 wow fadeInUp"></i>
                        <h3 className="mb-4 wow fadeInUp fs-32">"{t.quote}"</h3>
                        <span className="wow fadeInUp">{t.name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-light">
        <div className="container">
          <div className="row g-4">
            <div className="col-lg-5">
              <div className="subtitle id-color wow fadeInUp" data-wow-delay=".0s">Everything You Need to Know</div>
              <h2 className="wow fadeInUp" data-wow-delay=".2s">Frequently Asked Questions</h2>
            </div>

            <div className="col-lg-7">
              <div className="accordion s2 wow fadeInUp">
                <div className="accordion-section">
                  {service.faqs.map((faq, index) => (
                    <div key={index}>
                      <div className="accordion-section-title" data-tab={`#accordion-a${index}`}>
                        {faq.question}
                      </div>
                      <div className="accordion-section-content" id={`accordion-a${index}`}>
                        {faq.answer}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-color text-light pt-50 pb-50">
        <div className="container">
          <div className="row g-4 align-items-center">
            <div className="col-md-9">
              <h3 className="mb-0 fs-32">{service.callToActionHeading}</h3>
              <p className="mb-0">{service.callToActionDescription}</p>
            </div>
            <div className="col-lg-3 text-lg-end">
              <Link className="btn-main fx-slide btn-line" href="#booking"><span>Book Appointment</span></Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
