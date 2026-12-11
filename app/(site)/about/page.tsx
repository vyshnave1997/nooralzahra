'use client';
import { useState } from 'react';
import Link from 'next/link';

export default function About() {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <>
      <section id="subheader" className="bg-color-op-1 text-center">
        <div className="container relative z-2">
          <div className="row align-items-center">
            <div className="col-lg-12">
              <h1 className="wow fadeInUp">About Us</h1>
              <div className="border-bottom my-3"></div>
              <ul className="crumb wow fadeInDown">
                <li><Link href="/">Home</Link></li>
                <li className="active">About Us</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section>
        <div className="container">
          <div className="row g-4 gx-5 align-items-center">
            <div className="col-lg-6">
              <div className="row g-4">
                <div className="col-6">
                  <div className="row g-4">
                    <div className="col-lg-12">
                      <div className=" rounded-1 overflow-hidden wow zoomIn">
                        <img src="/images/misc/p1.webp" className="w-100 wow scaleIn" alt="" />
                      </div>
                    </div>

                  </div>
                </div>
                <div className="col-6">
                  <div className="row g-4">
                    <div className="spacer-single sm-hide"></div>

                    <div className="col-lg-12">
                      <div className=" rounded-1 overflow-hidden wow zoomIn" data-wow-delay=".3s">
                        <img src="/images/misc/p2.webp" className="w-100 wow scaleIn" alt="" data-wow-delay=".3s" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-lg-6">
              <div className="me-lg-3">
                <div className="subtitle s2 mb-3 wow fadeInUp" data-wow-delay=".0s">About Us</div>
                <h2 className="wow fadeInUp" data-wow-delay=".2s">Creating Confident Smiles Across Dubai</h2>
                <p className="wow fadeInUp" data-wow-delay=".4s">At Noor Alzahra Clinic, we are dedicated to creating healthy, confident smiles through expert dental care tailored to your individual needs. Located in the heart of Deira, Dubai, our clinic offers a warm, welcoming environment where patients of all ages receive high-quality treatment with compassion and professionalism.</p>
                <ul className="ul-check text-dark cols-2 fw-600 mb-4 wow fadeInUp" data-wow-delay=".6s">
                  <li>Personalized Treatment Plans</li>
                  <li>Gentle Care for Kids and Adults</li>
                  <li>State-of-the-Art Technology</li>
                  <li>Flexible Appointment Scheduling</li>
                </ul>

                <Link className="btn-main fx-slide wow fadeInUp" data-wow-delay=".8s" href="#booking"><span>Book Appointment</span></Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-light">
        <div className="container">
          <div className="row g-4 gx-5 align-items-center">
            <div className="col-lg-6 wow fadeInLeft">
              <div className="rounded-1 overflow-hidden shadow-soft">
                <img src="/images/owner/owner.jpeg" className="w-100 wow scaleIn" alt="Rajith - Founder" />
              </div>
            </div>
            <div className="col-lg-6">
              <div className="subtitle s2 mb-3 wow fadeInUp">Founder & Owner</div>
              <h2 className="wow fadeInUp">Meet Our Founder, <span className="id-color fw-bold">Mr. Rajith Rajendran</span></h2>
              <p className="wow fadeInUp">Mr. Rajith Rajendran is the Founder and Owner of Noor Al Zahra Clinic, where he oversees the clinic&apos;s vision, operations, and long-term strategic growth with a strong emphasis on quality, patient satisfaction, and excellence in healthcare delivery.</p>
              <p className="wow fadeInUp">An Aircraft Engineer and CPL by profession, he also heads a technical service company, reflecting his strong background in technical expertise, operational management, and precision-driven leadership. His professional experience has contributed to building a culture of discipline, efficiency, and high standards within the organization.</p>
              <div 
                style={{
                  maxHeight: isExpanded ? '1000px' : '0px',
                  opacity: isExpanded ? 1 : 0,
                  overflow: 'hidden',
                  transition: 'all 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
                  margin: isExpanded ? '15px 0' : '0'
                }}
              >
                <p className="mb-3">Known for his progressive outlook and commitment to service excellence, Mr. Rajith plays an integral role in shaping a patient-centric environment where advanced dental care is delivered with professionalism, integrity, and compassion.</p>
                <p className="mb-0">Under his leadership, Noor Al Zahra Clinic continues to grow as a trusted destination for modern dental healthcare, recognized for its ethical approach, advanced facilities, and dedicated patient care.</p>
              </div>

              <button 
                onClick={() => setIsExpanded(!isExpanded)} 
                className="d-inline-flex align-items-center gap-2 mt-3 border-0 bg-transparent id-color fw-bold px-0"
                style={{ 
                  cursor: 'pointer', 
                  transition: 'color 0.3s ease',
                  fontSize: '15px',
                  letterSpacing: '0.5px'
                }}
              >
                <span>{isExpanded ? 'Minimize' : 'See More'}</span>
                {isExpanded ? (
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ transition: 'transform 0.3s ease' }}><path d="m18 15-6-6-6 6"/></svg>
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ transition: 'transform 0.3s ease' }}><path d="m6 9 6 6 6-6"/></svg>
                )}
              </button>
            </div>
          </div>
        </div>
      </section>


      <section className="bg-color-op-1">
        <div className="container">
          <div className="row">
            <div className="col-lg-6 offset-lg-3 text-center">
              <div className="subtitle wow fadeInUp mb-3">Meet Our Dental Team</div>
              <h2 className="wow fadeInUp" data-wow-delay=".2s">Experts Behind Every Confident Smile</h2>
              <p className="wow fadeInUp">Our highly skilled and compassionate dental team is committed to delivering personalized, high-quality care that ensures every patient leaves with a healthier, more confident smile.</p>
              <div className="spacer-single"></div>
            </div>
          </div>
          <div className="row g-4 team-cards-row">
            <div className="col-lg-3 col-md-6">
              <Link href="/dentists#dr-deviprabha" className="text-decoration-none">
                <div className="relative rounded-1 overflow-hidden cursor-pointer">
                  <div className="rounded-1 overflow-hidden wow fadeIn zoomIn bg-white">
                    <img src="/images/DOC/devi.jpeg" className="w-100 wow scaleIn" alt="Dr. Deviprabha" />
                  </div>
                  <div className="abs w-100 start-0 bottom-0 z-3">
                    <div className="p-2 rounded-10 m-3 text-center bg-white wow fadeInDown">
                      <h4 className="mb-0 text-dark">Dr. Deviprabha</h4>
                      <p className="mb-2 text-muted">Co-Founder & Medical Director</p>
                    </div>
                  </div>
                </div>
              </Link>
            </div>

            <div className="col-lg-3 col-md-6">
              <Link href="/dentists#dr-arya-n-s" className="text-decoration-none">
                <div className="relative rounded-1 overflow-hidden cursor-pointer">
                  <div className="rounded-1 overflow-hidden wow fadeIn zoomIn bg-white">
                    <img src="/images/DOC/DR-ARYA-e1777893641789.webp" className="w-100 wow scaleIn" alt="Dr. Arya N S" />
                  </div>
                  <div className="abs w-100 start-0 bottom-0 z-3">
                    <div className="p-2 rounded-10 m-3 text-center bg-white wow fadeInDown">
                      <h4 className="mb-0 text-dark">Dr. Arya N S</h4>
                      <p className="mb-2 text-muted role-long">Medical Director (Al Ghubaiba Branch)</p>
                    </div>
                  </div>
                </div>
              </Link>
            </div>

            <div className="col-lg-3 col-md-6">
              <Link href="/dentists#dr-preethi-thomas-panicker" className="text-decoration-none">
                <div className="relative rounded-1 overflow-hidden cursor-pointer">
                  <div className="rounded-1 overflow-hidden wow fadeIn zoomIn bg-white">
                    <img src="/images/DOC/Dr.-Preethi-Thomas-Panicker.webp" className="w-100 wow scaleIn" alt="Dr. Preethi Thomas Panicker" />
                  </div>
                  <div className="abs w-100 start-0 bottom-0 z-3">
                    <div className="p-2 rounded-10 m-3 text-center bg-white wow fadeInDown">
                      <h4 className="mb-0 text-dark">Dr. Preethi Thomas Panicker</h4>
                      <p className="mb-2 text-muted">General Dentist</p>
                    </div>
                  </div>
                </div>
              </Link>
            </div>

            <div className="col-lg-3 col-md-6">
              <Link href="/dentists#dr-beema-thasneem" className="text-decoration-none">
                <div className="relative rounded-1 overflow-hidden cursor-pointer">
                  <div className="rounded-1 overflow-hidden wow fadeIn zoomIn bg-white">
                    <img src="/images/DOC/Dr.-Beema-Thasneem.webp" className="w-100 wow scaleIn" alt="Dr. Beema Thasneem" />
                  </div>
                  <div className="abs w-100 start-0 bottom-0 z-3">
                    <div className="p-2 rounded-10 m-3 text-center bg-white wow fadeInDown">
                      <h4 className="mb-0 text-dark">Dr. Beema Thasneem</h4>
                      <p className="mb-2 text-muted">General Dentist</p>
                    </div>
                  </div>
                </div>
              </Link>
            </div>

            <div className="col-lg-3 col-md-6">
              <Link href="/dentists#dr-henna-km" className="text-decoration-none">
                <div className="relative rounded-1 overflow-hidden cursor-pointer">
                  <div className="rounded-1 overflow-hidden wow fadeIn zoomIn bg-white">
                    <img src="/images/DOC/Dr-Henna-KM.webp" className="w-100 wow scaleIn" alt="Dr. Henna KM" />
                  </div>
                  <div className="abs w-100 start-0 bottom-0 z-3">
                    <div className="p-2 rounded-10 m-3 text-center bg-white wow fadeInDown">
                      <h4 className="mb-0 text-dark">Dr. Henna KM</h4>
                      <p className="mb-2 text-muted">General Dentist</p>
                    </div>
                  </div>
                </div>
              </Link>
            </div>

            <div className="col-lg-3 col-md-6">
              <Link href="/dentists#dr-ajisa" className="text-decoration-none">
                <div className="relative rounded-1 overflow-hidden cursor-pointer">
                  <div className="rounded-1 overflow-hidden wow fadeIn zoomIn bg-white">
                    <img src="/images/DOC/Dr.Ajisa.webp" className="w-100 wow scaleIn" alt="Dr. Ajisa" />
                  </div>
                  <div className="abs w-100 start-0 bottom-0 z-3">
                    <div className="p-2 rounded-10 m-3 text-center bg-white wow fadeInDown">
                      <h4 className="mb-0 text-dark">Dr. Ajisa</h4>
                      <p className="mb-2 text-muted">General Dentist</p>
                    </div>
                  </div>
                </div>
              </Link>
            </div>

            <div className="col-lg-3 col-md-6">
              <Link href="/dentists#dr-venkata-amitha" className="text-decoration-none">
                <div className="relative rounded-1 overflow-hidden cursor-pointer">
                  <div className="rounded-1 overflow-hidden wow fadeIn zoomIn bg-white">
                    <img src="/images/DOC/Dr.Venkata-Amitha.webp" className="w-100 wow scaleIn" alt="Dr. Venkata Amitha" />
                  </div>
                  <div className="abs w-100 start-0 bottom-0 z-3">
                    <div className="p-2 rounded-10 m-3 text-center bg-white wow fadeInDown">
                      <h4 className="mb-0 text-dark">Dr. Venkata Amitha</h4>
                      <p className="mb-2 text-muted">General Dentist</p>
                    </div>
                  </div>
                </div>
              </Link>
            </div>

            <div className="col-lg-3 col-md-6">
              <Link href="/dentists#dr-sreelekshmi-s" className="text-decoration-none">
                <div className="relative rounded-1 overflow-hidden cursor-pointer">
                  <div className="rounded-1 overflow-hidden wow fadeIn zoomIn bg-white">
                    <img src="/images/DOC/Dr.Sreelekshmi.webp" className="w-100 wow scaleIn" alt="Dr. Sreelekshmi S." />
                  </div>
                  <div className="abs w-100 start-0 bottom-0 z-3">
                    <div className="p-2 rounded-10 m-3 text-center bg-white wow fadeInDown">
                      <h4 className="mb-0 text-dark">Dr. Sreelekshmi S.</h4>
                      <p className="mb-2 text-muted">General Dentist</p>
                    </div>
                  </div>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section>
        <div className="container">
          <div className="row gy-4 gx-5 align-items-center">
            <div className="col-lg-6">
              <div className="subtitle id-color wow fadeInUp" data-wow-delay=".0s">Why Choose Us?</div>
              <h2 className="wow fadeInUp" data-wow-delay=".2s">Personalized Dental Care You Can Trust</h2>
              <div className="spacer-20"></div>

              <div className="row g-4">
                <div className="col-lg-6">
                  <div className="h-100">
                    <div className="relative wow fadeInUp">
                      <h5>Experienced Professionals</h5>
                      <p className="mb-0">Skilled dentists with years of expertise in advanced dental care.</p>
                    </div>
                  </div>
                </div>

                <div className="col-lg-6">
                  <div className="h-100">
                    <div className="relative wow fadeInUp">
                      <h5>Personalized Treatments</h5>
                      <p className="mb-0">Customized dental solutions tailored to your specific oral needs.</p>
                    </div>
                  </div>
                </div>

                <div className="col-lg-6">
                  <div className="h-100">
                    <div className="relative wow fadeInUp">
                      <h5>State-of-the-Art Technology</h5>
                      <p className="mb-0">Modern equipment ensures precise, safe, & efficient dental procedures.</p>
                    </div>
                  </div>
                </div>

                <div className="col-lg-6">
                  <div className="h-100">
                    <div className="relative wow fadeInUp">
                      <h5>Affordable Quality Care</h5>
                      <p className="mb-0">High-standard treatments offered at competitive and transparent pricing.</p>
                    </div>
                  </div>
                </div>

                <div className="col-lg-6">
                  <div className="h-100">
                    <div className="relative wow fadeInUp">
                      <h5>Comfort-Focused Environment</h5>
                      <p className="mb-0">Relaxing, clean, and friendly clinic designed for patient comfort.</p>
                    </div>
                  </div>
                </div>

                <div className="col-lg-6">
                  <div className="h-100">
                    <div className="relative wow fadeInUp">
                      <h5>Comprehensive Dental Services</h5>
                      <p className="mb-0">From preventive to cosmetic, we cover all dental specialty.</p>
                    </div>
                  </div>
                </div>
              </div>

            </div>

            <div className="col-lg-6">
              <div className="row g-4 align-items-center">
                <div className="col-6 text-end">
                  <div className="w-80 rounded-1 overflow-hidden mb-25 wow zoomIn d-inline-block">
                    <img src="/images/misc/s2.webp" className="w-100 wow scaleIn" alt="" />
                  </div>
                  <div className="w-100 rounded-1 overflow-hidden mb-25 wow zoomIn d-inline-block">
                    <img src="/images/misc/s3.webp" className="w-100 wow scaleIn" alt="" />
                  </div>
                </div>

                <div className="col-6">
                  <div className="w-100 rounded-1 overflow-hidden mb-25 wow zoomIn d-inline-block">
                    <img src="/images/misc/p3.webp" className="w-100 wow scaleIn" alt="" />
                  </div>
                </div>
              </div>
            </div>

          </div>

        </div>
      </section>
    </>
  );
}
