import Link from 'next/link';
import FaqList from '@/components/FaqList';
import JsonLd from '@/components/JsonLd';
import PageHeader from '@/components/PageHeader';
import { metaFor, pageLd } from '@/lib/seo';

export const metadata = metaFor('/services/cosmetic-dentistry');

const FAQS = [
  { question: 'Which cosmetic treatment is right for me?', answer: 'It depends on what you want to change. Whitening changes colour only, bonding repairs small chips and gaps, veneers change colour and shape, and aligners straighten teeth. The dentist will explain the options after an examination.' },
  { question: 'Do I need healthy teeth before cosmetic treatment?', answer: 'Yes. Decay and gum disease should be treated first, because cosmetic work lasts better on healthy teeth and gums.' },
  { question: 'Can cosmetic treatment be undone?', answer: 'Some can and some can’t. Whitening fades over time, and bonding can often be changed. Veneers and crowns usually need some enamel to be removed, which is permanent.' },
  { question: 'How much does cosmetic dentistry cost in Dubai?', answer: 'It depends on the treatment, the materials and the number of teeth. We give you the cost before treatment begins.' },
];

export default function CosmeticDentistry() {
  return (
    <>
      <JsonLd data={pageLd('/services/cosmetic-dentistry')} />
      <PageHeader path="/services/cosmetic-dentistry" />

      <section>
        <div className="container">
          <div className="row g-4 align-items-center">
            <div className="col-lg-7">
              <div className="relative">
                <div className="w-100 pe-5 pb-5 wow scaleIn">
                  <img src="/images/misc/l2-1200.webp" width={1200} height={763} className="w-100 rounded-1" alt="" />
                </div>
                <div className="bg-color rounded-1 text-light w-50 p-4 abs end-0 bottom-0 z-2 soft-shadow wow scaleIn" data-wow-delay=".2s">
                  <i className="fa fa-quote-left fs-32 abs"></i>
                  <h4 className="ps-50">Your natural beauty begins with a confident smile</h4>
                </div>
              </div>
            </div>
            <div className="col-lg-5">
              <div className="ps-lg-3">
                <div className="subtitle id-color wow fadeInUp" data-wow-delay=".2s">Cosmetic Dentistry</div>
                <h2 className="wow fadeInUp" data-wow-delay=".4s">Enhancing Your Smile with Art and Precision</h2>
                <p className="mb-0 wow fadeInUp" data-wow-delay=".6s">We believe your smile is your best accessory. Our cosmetic dentistry services are designed to improve the appearance of your teeth, gums, and overall smile—boosting your confidence and helping you look your best.</p>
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
              <h2 className="wow fadeInUp" data-wow-delay=".2s">Why Choose Our Cosmetic Dental Services?</h2>
            </div>

            <div className="col-lg-7">
              <ul className="ul-check fs-500">
                <li>Experienced cosmetic dentists with an eye for detail and artistry</li>
                <li>Advanced technology, including digital smile design and mock-up previews</li>
                <li>Customized treatment plans tailored to your aesthetic goals and lifestyle</li>
                <li>Gentle techniques with a focus on patient comfort and minimal discomfort</li>
                <li>Natural-looking results that enhance your facial features and confidence</li>
                <li>Comprehensive smile solutions—from simple touch-ups to full makeovers</li>
                <li>Clean, modern clinic environment with a warm and welcoming team</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section>
        <div className="container">
          <div className="row g-4 justify-content-center">
            <div className="col-lg-8 text-center">
              <div className="subtitle wow fadeInUp mb-3">Cosmetic Dentistry</div>
              <h2 className="wow fadeInUp" data-wow-delay=".2s">Cosmetic Treatments We Offer</h2>
            </div>
          </div>

          <div className="row g-4">
            <div className="col-lg-3 col-md-6">
              <div className="border-gray p-40 h-100 rounded-1">
                <div className="relative wow fadeInUp">
                  <h4><Link href="/services/teeth-whitening">Teeth Whitening</Link></h4>
                  <p className="mb-0">Brighten your smile safely with professional whitening that works in just one visit.</p>
                </div>
              </div>
            </div>

            <div className="col-lg-3 col-md-6">
              <div className="border-gray p-40 h-100 rounded-1">
                <div className="relative wow fadeInUp">
                  <h4><Link href="/services/hollywood-smile">Dental Veneers</Link></h4>
                  <p className="mb-0">Ultra-thin porcelain shells that cover imperfections and create a flawless smile.</p>
                </div>
              </div>
            </div>

            <div className="col-lg-3 col-md-6">
              <div className="border-gray p-40 h-100 rounded-1">
                <div className="relative wow fadeInUp">
                  <h4>Cosmetic Bonding</h4>
                  <p className="mb-0">An affordable way to repair chips, cracks, and small gaps using tooth-colored resin.</p>
                </div>
              </div>
            </div>

            <div className="col-lg-3 col-md-6">
              <div className="border-gray p-40 h-100 rounded-1">
                <div className="relative wow fadeInUp">
                  <h4><Link href="/services/hollywood-smile">Smile Makeovers</Link></h4>
                  <p className="mb-0">A customized combination of treatments to fully transform and enhance your smile.</p>
                </div>
              </div>
            </div>

            <div className="col-lg-3 col-md-6">
              <div className="border-gray p-40 h-100 rounded-1">
                <div className="relative wow fadeInUp">
                  <h4>Tooth Contouring</h4>
                  <p className="mb-0">Refine tooth shape and smooth rough edges for a more symmetrical, balanced smile.</p>
                </div>
              </div>
            </div>

            <div className="col-lg-3 col-md-6">
              <div className="border-gray p-40 h-100 rounded-1">
                <div className="relative wow fadeInUp">
                  <h4>Gum Contouring</h4>
                  <p className="mb-0">Reshape your gum line to correct a gummy smile and improve symmetry.</p>
                </div>
              </div>
            </div>

            <div className="col-lg-3 col-md-6">
              <div className="border-gray p-40 h-100 rounded-1">
                <div className="relative wow fadeInUp">
                  <h4><Link href="/services/orthodontics">Invisalign &amp; Clear Aligners</Link></h4>
                  <p className="mb-0">Straighten teeth discreetly with clear aligners—no brackets or wires needed.</p>
                </div>
              </div>
            </div>

            <div className="col-lg-3 col-md-6">
              <div className="border-gray p-40 h-100 rounded-1">
                <div className="relative wow fadeInUp">
                  <h4><Link href="/services/crowns-bridges">Metal-Free Crowns</Link></h4>
                  <p className="mb-0">Restore damaged teeth with all-ceramic crowns that blend seamlessly with your smile.</p>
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
              {/* Image */}
              <div className="col-lg-6 position-lg-absolute left-half h-100">
                <div className="image" style={{ backgroundImage: 'url(/images/misc/l3-1200.webp)', backgroundPosition: 'center', backgroundSize: 'cover' }}></div>
              </div>
              {/* Text */}
              <div className="col-lg-5 offset-lg-7">
                <div className="py-5 my-5">
                  <div className="owl-single-dots owl-carousel owl-theme">
                    <div className="item">
                      <i className="icofont-quote-left id-color fs-40 mb-4 wow fadeInUp"></i>
                      <h3 className="mb-4 wow fadeInUp fs-32">I never thought I’d love my smile this much. The veneers look so natural, and the process was surprisingly comfortable. I finally feel confident in every photo!</h3>
                      <span className="wow fadeInUp">Jessica M.</span>
                    </div>

                    <div className="item">
                      <i className="icofont-quote-left id-color fs-40 mb-4 wow fadeInUp"></i>
                      <h3 className="mb-4 wow fadeInUp fs-32">The team took the time to listen to what I wanted and made it happen. My whitening results were incredible, and I get compliments all the time. I actually enjoy going to the dentist now!</h3>
                      <span className="wow fadeInUp">Darren K.</span>
                    </div>

                    <div className="item">
                      <i className="icofont-quote-left id-color fs-40 mb-4 wow fadeInUp"></i>
                      <h3 className="mb-4 wow fadeInUp fs-32">From start to finish, I felt completely taken care of. My smile makeover was life-changing. I can’t stop smiling—literally!</h3>
                      <span className="wow fadeInUp">Elena R.</span>
                    </div>

                    <div className="item">
                      <i className="icofont-quote-left id-color fs-40 mb-4 wow fadeInUp"></i>
                      <h3 className="mb-4 wow fadeInUp fs-32">I was always self-conscious about my teeth. After my bonding and reshaping, it’s like I have a brand-new smile. Quick, painless, and totally worth it.</h3>
                      <span className="wow fadeInUp">Carlos F.</span>
                    </div>

                    <div className="item">
                      <i className="icofont-quote-left id-color fs-40 mb-4 wow fadeInUp"></i>
                      <h3 className="mb-4 wow fadeInUp fs-32">The results exceeded my expectations. The cosmetic work looks so natural, and the staff was supportive every step of the way.</h3>
                      <span className="wow fadeInUp">Aisha B.</span>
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
