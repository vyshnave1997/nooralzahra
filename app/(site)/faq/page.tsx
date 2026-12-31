import Link from 'next/link';
import FaqList from '@/components/FaqList';
import JsonLd from '@/components/JsonLd';
import PageHeader from '@/components/PageHeader';
import { faqEntities, metaFor, pageLd } from '@/lib/seo';

// Shown on the page and used for its structured data.
const FAQS = [
  { question: 'How often should I visit the dentist?', answer: 'Every six months suits many people, for a check-up and cleaning. Your dentist may suggest a different interval for you.' },
  { question: 'What should I do in a dental emergency?', answer: 'Call us straight away on +971 56 296 8753. We offer same-day care for severe pain, broken teeth or swelling. If you have trouble breathing or swallowing, or bleeding that won’t stop, call an ambulance on 998.' },
  { question: 'Do you treat children?', answer: 'Yes. We care for children of all ages. A first visit is recommended by the first birthday, or within six months of the first tooth.' },
  { question: 'What are my options for replacing missing teeth?', answer: 'Dental implants, bridges and dentures. The right choice depends on your gums, your jawbone, the teeth beside the gap and your preferences.' },
  { question: 'Is teeth whitening safe?', answer: 'For most adults with healthy teeth and gums, whitening is safe when a dental professional does it. Teeth can be sensitive for a few days, and crowns, veneers and fillings do not change colour.' },
  { question: 'Is root canal treatment painful?', answer: 'It is done under local anaesthetic, so it usually feels similar to having a filling. The tooth may be sore for a few days afterwards.' },
  { question: 'When are the clinics open?', answer: 'Every day, including weekends, from 10:00 AM to 10:30 PM.' },
  { question: 'Do I need an appointment?', answer: 'Booking ahead means a shorter wait. You can book online, by phone or on WhatsApp. Walk-ins are welcome for the GP.' },
  { question: 'Can I see a doctor or have a blood test?', answer: 'Yes. Every Noor Alzahra clinic offers General Practitioner consultations and blood test collection as well as dentistry.' },
  { question: 'How much will my treatment cost?', answer: 'It depends on the treatment, the materials and how many teeth are involved. We tell you the cost before treatment begins.' },
];

export const metadata = metaFor('/faq');

export default function FAQ() {
  return (
    <>
      <JsonLd data={pageLd('/faq', { mainEntity: faqEntities(FAQS) })} />
      <PageHeader path="/faq" />

      <section>
        <div className="container">
          <div className="row g-4 gx-5 justify-content-center wow fadeInUp">
            <div className="col-lg-12">
              <FaqList items={FAQS} />
              <p className="mt-4">
                Read more in our guides to <Link href="/services/dental-implants">dental implants</Link>, <Link href="/services/teeth-whitening">teeth whitening</Link>,{' '}
                <Link href="/services/root-canal-treatment">root canal treatment</Link> and <Link href="/services/pediatric-dentistry">children’s dentistry</Link>, or <Link href="/contact">contact us</Link>.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
