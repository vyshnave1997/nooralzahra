import Link from 'next/link';
import FaqList from '@/components/FaqList';
import JsonLd from '@/components/JsonLd';
import PageHeader from '@/components/PageHeader';
import { metaFor, pageLd } from '@/lib/seo';

export const metadata = metaFor('/services/preventive-dentistry');

const FAQS = [
  { question: 'What is preventive dentistry?', answer: 'It is the care that helps stop decay and gum disease before they start: regular check-ups, professional cleaning, fluoride, sealants and good daily habits at home.' },
  { question: 'What does fluoride do?', answer: 'Fluoride strengthens tooth enamel and helps prevent decay. It is in most toothpastes, and a dentist can also apply it to the teeth.' },
  { question: 'How do dental sealants work?', answer: 'A sealant is a thin protective coating on the chewing surfaces of the back teeth. It keeps food and bacteria out of the grooves where decay often starts.' },
  { question: 'Is preventive dentistry only for children?', answer: 'No. Children benefit from sealants and early advice, but adults need regular check-ups and cleaning too, because gum disease becomes more common with age.' },
];

export default function PreventiveDentistry() {
  return (
    <>
      <JsonLd data={pageLd('/services/preventive-dentistry')} />
      <PageHeader path="/services/preventive-dentistry" />

      <section>
        <div className="container">
          <div className="row g-4 gx-5 align-items-center">
            <div className="col-lg-6">
              <div className="row g-4">
                <div className="col-lg-6">
                  <div className="relative rounded-1 overflow-hidden wow zoomIn">
                    <img src="/images/misc/p1-800.webp" width={800} height={1080} className="w-100 wow scaleIn" alt="" />
                    <div className="de-overlay-gradient-color h-50 top-50"></div>
                  </div>
                </div>
                <div className="col-lg-6" data-wow-delay=".3s">
                  <div className="relative rounded-1 overflow-hidden wow zoomIn">
                    <img src="/images/misc/p2-800.webp" width={800} height={1080} className="w-100 wow scaleIn" alt="" />
                    <div className="de-overlay-gradient-color h-50 top-50"></div>
                  </div>
                </div>
              </div>
            </div>
            <div className="col-lg-6">
              <div className="ps-lg-3">
                <div className="subtitle id-color wow fadeInUp" data-wow-delay=".2s">Preventive Dentistry</div>
                <h2 className="wow fadeInUp" data-wow-delay=".4s">Building Healthy Smiles That Last a Lifetime</h2>
                <p className="mb-0 wow fadeInUp" data-wow-delay=".6s">We believe the best dental care begins with prevention. Preventive dentistry helps children and adults avoid dental problems before they start, with regular check-ups, cleaning, fluoride and good habits at home. Our goal is to make every visit positive, educational, and supportive for the whole family.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-color-op-1">
        <div className="container">
          <div className="row g-4">
            <div className="col-lg-5">
              <div className="subtitle id-color wow fadeInUp" data-wow-delay=".0s">Why Choose Us</div>
              <h2 className="wow fadeInUp" data-wow-delay=".2s">Why Choose Our Preventive Dental Services?</h2>
            </div>

            <div className="col-lg-7">
              <div className="row g-4">
                <div className="col-md-6 wow fadeInUp" data-wow-delay=".3s">
                  <div className="relative">
                    <span className="abs w-70px p-3 circle bg-color d-block">
                      <img src="/images/ui/check-white.png" width={512} height={512} className="w-100" alt="" />
                    </span>
                    <div className="ps-90">
                      <h5>Kid-Friendly Environment</h5>
                      <p className="mb-0">Our space is fun, welcoming, and designed to keep children relaxed and happy during every visit.</p>
                    </div>
                  </div>
                </div>

                <div className="col-md-6 wow fadeInUp" data-wow-delay=".3s">
                  <div className="relative">
                    <span className="abs w-70px p-3 circle bg-color d-block">
                      <img src="/images/ui/check-white.png" width={512} height={512} className="w-100" alt="" />
                    </span>
                    <div className="ps-90">
                      <h5>Experienced with Children</h5>
                      <p className="mb-0">Our team is experienced in caring for children, using gentle techniques.</p>
                    </div>
                  </div>
                </div>

                <div className="col-md-6 wow fadeInUp" data-wow-delay=".3s">
                  <div className="relative">
                    <span className="abs w-70px p-3 circle bg-color d-block">
                      <img src="/images/ui/check-white.png" width={512} height={512} className="w-100" alt="" />
                    </span>
                    <div className="ps-90">
                      <h5>Preventive Focus</h5>
                      <p className="mb-0">We emphasize early detection and education to help kids avoid problems before they start.</p>
                    </div>
                  </div>
                </div>

                <div className="col-md-6 wow fadeInUp" data-wow-delay=".3s">
                  <div className="relative">
                    <span className="abs w-70px p-3 circle bg-color d-block">
                      <img src="/images/ui/check-white.png" width={512} height={512} className="w-100" alt="" />
                    </span>
                    <div className="ps-90">
                      <h5>Modern Technology</h5>
                      <p className="mb-0">We use child-safe digital X-rays and advanced tools to ensure accuracy, safety, and comfort.</p>
                    </div>
                  </div>
                </div>

                <div className="col-md-6 wow fadeInUp" data-wow-delay=".3s">
                  <div className="relative">
                    <span className="abs w-70px p-3 circle bg-color d-block">
                      <img src="/images/ui/check-white.png" width={512} height={512} className="w-100" alt="" />
                    </span>
                    <div className="ps-90">
                      <h5>Parent &amp; Patient Education</h5>
                      <p className="mb-0">We take time to teach proper brushing, flossing, and nutrition to build long-term dental health.</p>
                    </div>
                  </div>
                </div>

                <div className="col-md-6 wow fadeInUp" data-wow-delay=".3s">
                  <div className="relative">
                    <span className="abs w-70px p-3 circle bg-color d-block">
                      <img src="/images/ui/check-white.png" width={512} height={512} className="w-100" alt="" />
                    </span>
                    <div className="ps-90">
                      <h5>Flexible Scheduling</h5>
                      <p className="mb-0">We offer after-school and weekend appointments to fit your family’s busy schedule.</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section>
        <div className="container">
          <div className="row g-4 justify-content-center">
            <div className="col-lg-8 text-center">
              <div className="subtitle wow fadeInUp mb-3">Preventive Dentistry</div>
              <h2 className="wow fadeInUp" data-wow-delay=".2s">Preventive Treatments We Offer</h2>
            </div>
          </div>

          <div className="row g-4">
            <div className="col-lg-4 col-md-6">
              <div className="border-gray p-40 h-100 rounded-1">
                <div className="relative wow fadeInUp">
                  <h4><Link href="/services/scaling-polishing">Routine Exams &amp; Cleanings</Link></h4>
                  <p className="mb-0">Maintain a healthy smile with regular checkups and cleanings that remove plaque and detect early issues.</p>
                </div>
              </div>
            </div>

            <div className="col-lg-4 col-md-6">
              <div className="border-gray p-40 h-100 rounded-1">
                <div className="relative wow fadeInUp">
                  <h4>Fluoride Treatments</h4>
                  <p className="mb-0">Strengthen enamel and help prevent cavities with safe, quick fluoride applications tailored for kids.</p>
                </div>
              </div>
            </div>

            <div className="col-lg-4 col-md-6">
              <div className="border-gray p-40 h-100 rounded-1">
                <div className="relative wow fadeInUp">
                  <h4>Dental Sealants</h4>
                  <p className="mb-0">Protect your child’s molars from decay with a thin, invisible coating that lasts for years.</p>
                </div>
              </div>
            </div>

            <div className="col-lg-4 col-md-6">
              <div className="border-gray p-40 h-100 rounded-1">
                <div className="relative wow fadeInUp">
                  <h4>Digital X-Rays</h4>
                  <p className="mb-0">Safe, low-radiation imaging to catch cavities, monitor growth, and ensure accurate diagnosis.</p>
                </div>
              </div>
            </div>

            <div className="col-lg-4 col-md-6">
              <div className="border-gray p-40 h-100 rounded-1">
                <div className="relative wow fadeInUp">
                  <h4>Oral Health Education</h4>
                  <p className="mb-0">We teach kids and parents how to care for teeth at home—setting the foundation for lifelong habits.</p>
                </div>
              </div>
            </div>

            <div className="col-lg-4 col-md-6">
              <div className="border-gray p-40 h-100 rounded-1">
                <div className="relative wow fadeInUp">
                  <h4>Habit Counseling</h4>
                  <p className="mb-0">We offer guidance on habits like thumb-sucking and pacifier use to prevent future alignment issues.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-color-op-2 no-top no-bottom overflow-hidden">
        <div className="container-fluid position-relative half-fluid">
          <div className="container">
            <div className="row">
              <div className="col-lg-6 position-lg-absolute left-half h-100">
                <div className="image" style={{ backgroundImage: 'url(/images/misc/s2-800.webp)', backgroundPosition: 'center', backgroundSize: 'cover' }}></div>
              </div>
              <div className="col-lg-5 offset-lg-7">
                <div className="py-5 my-5">
                  <div className="owl-single-dots owl-carousel owl-theme">
                    <div className="item">
                      <i className="icofont-quote-left id-color fs-40 mb-4 wow fadeInUp"></i>
                      <h3 className="mb-4 wow fadeInUp fs-32">The staff is so patient and gentle with my daughter. She actually looks forward to going to the dentist now!</h3>
                      <span className="wow fadeInUp">Rachel T.</span>
                    </div>

                    <div className="item">
                      <i className="icofont-quote-left id-color fs-40 mb-4 wow fadeInUp"></i>
                      <h3 className="mb-4 wow fadeInUp fs-32">We had an emergency and they saw us the same day. I’m so grateful for their quick response and kindness!</h3>
                      <span className="wow fadeInUp">Michael L.</span>
                    </div>

                    <div className="item">
                      <i className="icofont-quote-left id-color fs-40 mb-4 wow fadeInUp"></i>
                      <h3 className="mb-4 wow fadeInUp fs-32">Clean, cheerful, and professional. The entire team makes dental visits a positive experience for my kids.</h3>
                      <span className="wow fadeInUp">Emily S.</span>
                    </div>

                    <div className="item">
                      <i className="icofont-quote-left id-color fs-40 mb-4 wow fadeInUp"></i>
                      <h3 className="mb-4 wow fadeInUp fs-32">My son used to be terrified of dentists. Now he walks in with a smile. I can’t thank this team enough!</h3>
                      <span className="wow fadeInUp">Daniel K.</span>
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
