import Link from 'next/link';
import JsonLd from '@/components/JsonLd';
import ContactForm from '@/components/ContactForm';
import { breadcrumbLd, pageMeta } from '@/lib/seo';

export const metadata = pageMeta({
  path: "/contact",
  title: "Contact Us & Book a Dental Appointment",
  description: "Call or WhatsApp +971 56 296 8753, email care@nooralzahra.com or send a message to book at Noor Alzahra in Al Fahidi or Deira, Dubai. Open every day, 10 AM – 10:30 PM.",
  keywords: ["book dentist appointment Dubai","dental clinic contact Dubai","dentist WhatsApp Dubai"],
});

export default function Contact() {
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Contact', path: '/contact' }])} />
      <section id="subheader" className="bg-color-op-1 text-center">
        <div className="container relative z-2">
          <div className="row align-items-center">
            <div className="col-lg-12">
              <h1 className="wow fadeInUp">Contact Us</h1>
              <div className="border-bottom my-3"></div>
              <ul className="crumb wow fadeInDown">
                <li><Link href="/">Home</Link></li>
                <li className="active">Contact</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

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

                <div className="col-lg-6">
                  <div className="fw-bold text-dark"><i className="icofont-location-pin me-2 id-color-2"></i>Clinic Location</div>
                  PR 183 5th Floor 501, Near Al Ghubaiba Metro Station, Al Souq Al Kabeer - Al Fahidi - Dubai
                </div>

                <div className="col-lg-6">
                  <div className="fw-bold text-dark"><i className="icofont-phone me-2 id-color-2"></i>Call Us Directly</div>
                  <a href="tel:+971562968753" className="text-black text-decoration-none">+971 56 296 8753</a>
                </div>

                <div className="col-lg-6">
                  <div className="fw-bold text-dark"><i className="icofont-envelope me-2 id-color-2"></i>Send a Message</div>
                  <a href="mailto:care@nooralzahra.com" className="text-black text-decoration-none">care@nooralzahra.com</a>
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
