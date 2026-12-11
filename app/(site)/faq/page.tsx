import Link from 'next/link';
import JsonLd from '@/components/JsonLd';
import { breadcrumbLd, faqLd, pageMeta } from '@/lib/seo';

// Same questions as the accordion below; used for Google's FAQ rich results.
const FAQS = [
  { question: 'How often should I visit the dentist?', answer: 'It’s recommended to see your dentist every 6 months for a routine check-up and cleaning, unless advised otherwise.' },
  { question: 'What should I do in a dental emergency?', answer: 'Call our office immediately. We offer same-day emergency care for issues like severe pain, broken teeth, or swelling.' },
  { question: 'Do you offer services for kids?', answer: 'Absolutely! We provide gentle, friendly pediatric dental care for children of all ages.' },
  { question: 'What are my options for replacing missing teeth?', answer: 'We offer dental implants, bridges, and dentures depending on your needs and preferences.' },
  { question: 'Is teeth whitening safe?', answer: 'Yes, when performed by a dental professional, teeth whitening is safe and effective with long-lasting results.' },
];

export const metadata = pageMeta({
  path: "/faq",
  title: "Dental FAQ: Check-ups, Emergencies, Whitening & More",
  description: "Answers to common questions about dental check-ups, emergencies, children’s dentistry, replacing missing teeth and teeth whitening at Noor Alzahra, Dubai.",
  keywords: ["dental FAQ","dental emergency Dubai","how often to visit the dentist"],
});

export default function FAQ() {
  return (
    <>
      <JsonLd data={[faqLd(FAQS), breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'FAQ', path: '/faq' }])]} />
      <section id="subheader" className="bg-color-op-1 text-center">
        <div className="container relative z-2">
          <div className="row align-items-center">
            <div className="col-lg-12">
              <h1 className="wow fadeInUp">FAQ</h1>
              <div className="border-bottom my-3"></div>
              <ul className="crumb wow fadeInDown">
                <li><Link href="/">Home</Link></li>
                <li className="active">FAQ</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section>
        <div className="container">
          <div className="row g-4 gx-5 justify-content-center wow fadeInUp">
            <div className="col-lg-12">
              <div className="de-tab plain">
                <ul className="d-tab-nav mb-4 border-bottom pb-4 d-flex justify-content-between">
                  <li className="active-tab">General Care</li>
                  <li>Cosmetic Dentistry</li>
                  <li>Restorative Dentistry</li>
                  <li>Insurance &amp; Appointments</li>
                </ul>
                <ul className="d-tab-content text-start py-4">
                  <li>
                    <div className="accordion-section">
                      <div className="accordion-section-title" data-tab="#accordion-a1">
                        How often should I visit the dentist?
                      </div>
                      <div className="accordion-section-content" id="accordion-a1">It’s recommended to see your dentist every 6 months for a routine check-up and cleaning, unless advised otherwise.
                      </div>
                      <div className="accordion-section-title" data-tab="#accordion-a2">
                        What should I do in a dental emergency?
                      </div>
                      <div className="accordion-section-content" id="accordion-a2">
                        Call our office immediately. We offer same-day emergency care for issues like severe pain, broken teeth, or swelling.
                      </div>
                      <div className="accordion-section-title" data-tab="#accordion-a3">
                        Do you offer services for kids?
                      </div>
                      <div className="accordion-section-content" id="accordion-a3">
                        Absolutely! We provide gentle, friendly pediatric dental care for children of all ages.
                      </div>
                      <div className="accordion-section-title" data-tab="#accordion-a4">
                        What are my options for replacing missing teeth?
                      </div>
                      <div className="accordion-section-content" id="accordion-a4">
                        We offer dental implants, bridges, and dentures depending on your needs and preferences.
                      </div>
                      <div className="accordion-section-title" data-tab="#accordion-a5">
                        Is teeth whitening safe?
                      </div>
                      <div className="accordion-section-content" id="accordion-a5">
                        Yes, when performed by a dental professional, teeth whitening is safe and effective with long-lasting results.
                      </div>
                    </div>
                  </li>

                  <li>
                    <div className="accordion-section">
                      <div className="accordion-section-title" data-tab="#accordion-b1">
                        How often should I visit the dentist?
                      </div>
                      <div className="accordion-section-content" id="accordion-b1">It’s recommended to see your dentist every 6 months for a routine check-up and cleaning, unless advised otherwise.
                      </div>
                      <div className="accordion-section-title" data-tab="#accordion-b2">
                        What should I do in a dental emergency?
                      </div>
                      <div className="accordion-section-content" id="accordion-b2">
                        Call our office immediately. We offer same-day emergency care for issues like severe pain, broken teeth, or swelling.
                      </div>
                      <div className="accordion-section-title" data-tab="#accordion-b3">
                        Do you offer services for kids?
                      </div>
                      <div className="accordion-section-content" id="accordion-b3">
                        Absolutely! We provide gentle, friendly pediatric dental care for children of all ages.
                      </div>
                      <div className="accordion-section-title" data-tab="#accordion-b4">
                        What are my options for replacing missing teeth?
                      </div>
                      <div className="accordion-section-content" id="accordion-b4">
                        We offer dental implants, bridges, and dentures depending on your needs and preferences.
                      </div>
                      <div className="accordion-section-title" data-tab="#accordion-b5">
                        Is teeth whitening safe?
                      </div>
                      <div className="accordion-section-content" id="accordion-b5">
                        Yes, when performed by a dental professional, teeth whitening is safe and effective with long-lasting results.
                      </div>
                    </div>
                  </li>

                  <li>
                    <div className="accordion-section">
                      <div className="accordion-section-title" data-tab="#accordion-c1">
                        How often should I visit the dentist?
                      </div>
                      <div className="accordion-section-content" id="accordion-c1">It’s recommended to see your dentist every 6 months for a routine check-up and cleaning, unless advised otherwise.
                      </div>
                      <div className="accordion-section-title" data-tab="#accordion-c2">
                        What should I do in a dental emergency?
                      </div>
                      <div className="accordion-section-content" id="accordion-c2">
                        Call our office immediately. We offer same-day emergency care for issues like severe pain, broken teeth, or swelling.
                      </div>
                      <div className="accordion-section-title" data-tab="#accordion-c3">
                        Do you offer services for kids?
                      </div>
                      <div className="accordion-section-content" id="accordion-c3">
                        Absolutely! We provide gentle, friendly pediatric dental care for children of all ages.
                      </div>
                      <div className="accordion-section-title" data-tab="#accordion-c4">
                        What are my options for replacing missing teeth?
                      </div>
                      <div className="accordion-section-content" id="accordion-c4">
                        We offer dental implants, bridges, and dentures depending on your needs and preferences.
                      </div>
                      <div className="accordion-section-title" data-tab="#accordion-c5">
                        Is teeth whitening safe?
                      </div>
                      <div className="accordion-section-content" id="accordion-c5">
                        Yes, when performed by a dental professional, teeth whitening is safe and effective with long-lasting results.
                      </div>
                    </div>
                  </li>

                  <li>
                    <div className="accordion-section">
                      <div className="accordion-section-title" data-tab="#accordion-d1">
                        How often should I visit the dentist?
                      </div>
                      <div className="accordion-section-content" id="accordion-d1">It’s recommended to see your dentist every 6 months for a routine check-up and cleaning, unless advised otherwise.
                      </div>
                      <div className="accordion-section-title" data-tab="#accordion-d2">
                        What should I do in a dental emergency?
                      </div>
                      <div className="accordion-section-content" id="accordion-d2">
                        Call our office immediately. We offer same-day emergency care for issues like severe pain, broken teeth, or swelling.
                      </div>
                      <div className="accordion-section-title" data-tab="#accordion-d3">
                        Do you offer services for kids?
                      </div>
                      <div className="accordion-section-content" id="accordion-d3">
                        Absolutely! We provide gentle, friendly pediatric dental care for children of all ages.
                      </div>
                      <div className="accordion-section-title" data-tab="#accordion-d4">
                        What are my options for replacing missing teeth?
                      </div>
                      <div className="accordion-section-content" id="accordion-d4">
                        We offer dental implants, bridges, and dentures depending on your needs and preferences.
                      </div>
                      <div className="accordion-section-title" data-tab="#accordion-d5">
                        Is teeth whitening safe?
                      </div>
                      <div className="accordion-section-content" id="accordion-d5">
                        Yes, when performed by a dental professional, teeth whitening is safe and effective with long-lasting results.
                      </div>
                    </div>
                  </li>

                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
