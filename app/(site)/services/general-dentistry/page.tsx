import Link from 'next/link';
import FaqList from '@/components/FaqList';
import JsonLd from '@/components/JsonLd';
import PageHeader from '@/components/PageHeader';
import { metaFor, pageLd } from '@/lib/seo';

export const metadata = metaFor('/services/general-dentistry');

const FAQS = [
  { question: 'How often should I visit the dentist?', answer: 'Every six months suits many people, but your dentist may suggest a shorter or longer gap depending on your teeth and gums.' },
  { question: 'What happens at a dental check-up?', answer: 'The dentist examines your teeth, gums and mouth, asks about any problems, takes digital X-rays if they are needed and explains what they find before any treatment starts.' },
  { question: 'What should I do in a dental emergency?', answer: 'Call the clinic straight away. We offer same-day care for severe pain, broken teeth or swelling. If you have trouble breathing or swallowing, or bleeding that won’t stop, call 998.' },
  { question: 'Why do my gums bleed when I brush?', answer: 'Bleeding gums are often an early sign of gum disease, caused by plaque along the gum line. Book a check-up and cleaning, and keep brushing gently twice a day.' },
];

export default function GeneralDentistry() {
  return (
    <>
      <JsonLd data={pageLd('/services/general-dentistry')} />
      <PageHeader path="/services/general-dentistry" />

      <section>
        <div className="container">
          <div className="row g-4 align-items-center">
            <div className="col-lg-6">
              <div className="relative">
                <div className="w-100 pe-5 pb-5 wow scaleIn">
                  <img src="/images/misc/l1-1200.webp" width={1200} height={763} className="w-100 rounded-1" alt="" />
                </div>
                <img src="/images/misc/s1-800.webp" className="w-40 rounded-1 abs end-0 bottom-0 z-2 soft-shadow wow scaleIn" data-wow-delay=".2s" alt="" />
              </div>
            </div>
            <div className="col-lg-6">
              <div className="ps-lg-3">
                <div className="subtitle id-color wow fadeInUp" data-wow-delay=".2s">General Dentistry</div>
                <h2 className="wow fadeInUp" data-wow-delay=".4s">Comprehensive Oral Care for Every Stage of Life</h2>
                <p className="mb-0 wow fadeInUp" data-wow-delay=".6s">Our general dentistry services focus on the prevention, diagnosis, and treatment of a wide range of oral health issues. Whether you&apos;re coming in for a routine check-up or seeking relief from dental pain, our experienced team is here to help you maintain a healthy, confident smile.</p>
              </div>
            </div>
          </div>

          <div className="spacer-double"></div>

          <div className="row g-4">
            <div className="col-lg-4 col-md-6">
              <div className="border-gray p-40 h-100 rounded-1">
                <div className="relative wow fadeInUp">
                  <h4><Link href="/services/scaling-polishing">Routine Exams & Cleanings</Link></h4>
                  <p className="mb-0">Keep your teeth and gums healthy with regular check-ups and cleanings.</p>
                </div>
              </div>
            </div>

            <div className="col-lg-4 col-md-6">
              <div className="border-gray p-40 h-100 rounded-1">
                <div className="relative wow fadeInUp">
                  <h4>Digital X-rays & Diagnostics</h4>
                  <p className="mb-0">Quick, safe imaging to detect hidden dental issues early.</p>
                </div>
              </div>
            </div>

            <div className="col-lg-4 col-md-6">
              <div className="border-gray p-40 h-100 rounded-1">
                <div className="relative wow fadeInUp">
                  <h4><Link href="/services/tooth-filling">Tooth-Colored Fillings</Link></h4>
                  <p className="mb-0">Natural-looking solutions to treat cavities and restore strength to your teeth.</p>
                </div>
              </div>
            </div>

            <div className="col-lg-4 col-md-6">
              <div className="border-gray p-40 h-100 rounded-1">
                <div className="relative wow fadeInUp">
                  <h4><Link href="/services/tooth-extraction">Tooth Extractions</Link></h4>
                  <p className="mb-0">Comfortable, gentle removal of damaged or problematic teeth.</p>
                </div>
              </div>
            </div>

            <div className="col-lg-4 col-md-6">
              <div className="border-gray p-40 h-100 rounded-1">
                <div className="relative wow fadeInUp">
                  <h4><Link href="/services/root-canal-treatment">Root Canal Therapy</Link></h4>
                  <p className="mb-0">Save infected teeth with this pain-relieving, tooth-saving procedure.</p>
                </div>
              </div>
            </div>

            <div className="col-lg-4 col-md-6">
              <div className="border-gray p-40 h-100 rounded-1">
                <div className="relative wow fadeInUp">
                  <h4>Gum Disease Treatment</h4>
                  <p className="mb-0">Non-surgical and deep-cleaning options to treat gingivitis and periodontitis.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="text-light bg-dark no-top no-bottom overflow-hidden">
        <div className="container-fluid position-relative half-fluid">
          <div className="container">
            <div className="row">
              {/* Image */}
              <div className="col-lg-6 position-lg-absolute right-half h-100">
                <div className="triangle-bottomright-dark"></div>
                <div className="image" style={{ backgroundImage: 'url(/images/misc/s5-800.webp)', backgroundPosition: 'center', backgroundSize: 'cover' }}></div>
              </div>
              {/* Text */}
              <div className="col-lg-6">
                <div className="me-lg-3">
                  <div className="py-5 my-5 me-lg-3">
                    <div className="subtitle s2 mb-3 wow fadeInUp" data-wow-delay=".0s">Top Reasons</div>
                    <h2 className="wow fadeInUp" data-wow-delay=".2s">Why Choose Us</h2>

                    <div className="row g-4">
                      <div className="col-lg-8 col-md-8 col-sm-6">
                        <ul className="ul-check fw-600 text-white mb-4 wow fadeInUp" data-wow-delay=".6s">
                          <li>Experienced & Gentle Dentists</li>
                          <li>Modern Technology</li>
                          <li>Flexible Appointments</li>
                          <li>Transparent Pricing</li>
                          <li>Personalized Treatment Plans</li>
                          <li>Sterile & Safe Facility</li>
                        </ul>
                      </div>
                    </div>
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
                <FaqList items={FAQS} />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-color text-light pt-50 pb-50">
        <div className="container">
          <div className="row g-4 align-items-center">
            <div className="col-md-9">
              <h3 className="mb-0 fs-32">Ready to Book Your Appointment?</h3>
              <p className="mb-0">Contact us today to schedule your visit and take the first step toward a healthier smile.</p>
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
