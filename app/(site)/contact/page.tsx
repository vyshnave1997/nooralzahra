import Link from 'next/link';
import JsonLd from '@/components/JsonLd';
import PageHeader from '@/components/PageHeader';
import ContactForm from '@/components/ContactForm';
import { clinicsData } from '@/data/clinics';
import { metaFor, pageLd } from '@/lib/seo';

export const metadata = metaFor('/contact');

export default function Contact() {
  return (
    <>
      <JsonLd data={pageLd('/contact')} />
      <PageHeader path="/contact" />

      <section>
        <div className="container">
          <div className="row g-4">
            <div className="col-lg-6">
              <div className="subtitle">Get In Touch</div>
              <h2 className="wow fadeInUp">We are always ready to help you and answer your questions</h2>

              <p>Whether you have a question, a suggestion, or just want to say hello, this is the place to do it. Please fill out the form below with your details and message, and we&apos;ll get back to you as soon as possible.</p>

              <div className="row g-4 gx-5">
                <div className="col-lg-6">
                  <div className="fw-bold text-dark"><i className="icofont-clock-time me-2 id-color-2"></i>We&apos;re Open</div>
                  Monday - Sunday 10:00 - 22:30
                </div>

                {clinicsData.map((c) => (
                  <div className="col-lg-6" key={c.id}>
                    <div className="fw-bold text-dark"><i className="icofont-location-pin me-2 id-color-2"></i>{c.name}</div>
                    {c.address}<br />
                    <a href={`tel:${c.phone.replace(/\s/g, '')}`} className="text-black text-decoration-none">{c.phone}</a><br />
                    <Link href={c.page ? `/branches/${c.id}` : `/branches#${c.id}`}>Map and details</Link>
                  </div>
                ))}

                <div className="col-lg-6">
                  <div className="fw-bold text-dark"><i className="icofont-envelope me-2 id-color-2"></i>Send a Message</div>
                  <a href="mailto:care@nooralzahra.ae" className="text-black text-decoration-none">care@nooralzahra.ae</a>
                </div>
              </div>

            </div>

            <div className="col-lg-6">
              <ContactForm />
            </div>

          </div>
        </div>
      </section>

      <section className="no-top no-bottom">
        <iframe
          title="Map of the area around Al Ghubaiba Metro Station, Dubai"
          src="https://maps.google.com/maps?q=Al%20Ghubaiba%20Metro%20Station,%20Al%20Souq%20Al%20Kabeer,%20Dubai&t=&z=15&ie=UTF8&iwloc=&output=embed"
          width="100%"
          height="450"
          style={{ border: 0, display: 'block' }}
          allowFullScreen
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        ></iframe>
      </section>
    </>
  );
}
