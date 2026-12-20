import { Fragment } from 'react';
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
              <div className="accordion-section">
                {FAQS.map((f, i) => (
                  <Fragment key={f.question}>
                    <div className="accordion-section-title" data-tab={`#accordion-a${i + 1}`}>{f.question}</div>
                    <div className="accordion-section-content" id={`accordion-a${i + 1}`}>{f.answer}</div>
                  </Fragment>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
