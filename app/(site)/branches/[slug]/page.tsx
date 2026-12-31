import Link from 'next/link';
import { notFound } from 'next/navigation';
import FaqList from '@/components/FaqList';
import JsonLd from '@/components/JsonLd';
import PageHeader from '@/components/PageHeader';
import { clinicsData } from '@/data/clinics';
import { dentistsData, doctorSlug } from '@/data/dentists';
import { SEO_PAGES } from '@/data/seo-pages';
import { servicesData } from '@/data/services';
import { EMAIL, HOURS_TEXT, clinicLdId, metaFor, pageLd } from '@/lib/seo';

type Props = { params: Promise<{ slug: string }> };

/** One page per clinic that has `page` details in data/clinics.ts (and an entry in data/seo-pages.ts). */
export const dynamicParams = false;
export const generateStaticParams = () => clinicsData.filter((c) => c.page).map((c) => ({ slug: c.id }));

export async function generateMetadata({ params }: Props) {
  return metaFor(`/branches/${(await params).slug}`);
}

export default async function ClinicPage({ params }: Props) {
  const { slug } = await params;
  const clinic = clinicsData.find((c) => c.id === slug && c.page);
  if (!clinic?.page) notFound();

  const path = `/branches/${slug}`;
  const tel = `tel:${clinic.phone.replace(/\s/g, '')}`;
  const doctors = dentistsData.filter((d) => clinic.page!.doctors.includes(doctorSlug(d.name)));
  const dental = servicesData.filter((s) => s.category !== 'medical');
  const faqs = [
    { question: `Where is the ${clinic.page.linkText} clinic?`, answer: `${clinic.address}. ${clinic.page.gettingHere}` },
    { question: 'What are the opening hours?', answer: `${HOURS_TEXT}, including weekends.` },
    { question: 'Do I need an appointment?', answer: `Booking ahead means a shorter wait. You can book online, call ${clinic.phone} or send a WhatsApp message to the same number. Walk-ins are welcome for the GP.` },
    { question: 'Can I see a doctor or have a blood test here?', answer: 'Yes. Like every Noor Alzahra clinic, this one offers General Practitioner consultations and blood test collection as well as dentistry.' },
  ];

  return (
    <>
      <JsonLd data={pageLd(path, { about: { '@id': clinicLdId(clinic.id) }, mainEntity: { '@id': clinicLdId(clinic.id) } })} />
      <PageHeader path={path} />

      <section>
        <div className="container">
          <div className="row g-4 gx-5 align-items-center">
            <div className="col-lg-6">
              <img src={clinic.image} className="w-100 rounded-1" alt={clinic.page.imageAlt} />
            </div>
            <div className="col-lg-6">
              <h2>{clinic.name}</h2>
              <p>{clinic.page.intro}</p>
              <ul className="ul-check">
                <li><strong>Address:</strong> {clinic.address}</li>
                <li><strong>Phone and WhatsApp:</strong> <a href={tel}>{clinic.phone}</a></li>
                <li><strong>Email:</strong> <a href={`mailto:${EMAIL}`}>{EMAIL}</a></li>
                <li><strong>Hours:</strong> {HOURS_TEXT}</li>
              </ul>
              <a href="#booking" data-clinic={clinic.id} className="btn-main fx-slide me-2"><span>Book Appointment</span></a>
              <a href={clinic.mapUrl} target="_blank" rel="noopener noreferrer" className="btn-main fx-slide"><span>Get directions</span></a>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-light">
        <div className="container">
          <div className="row g-4 gx-5">
            <div className="col-lg-8">
              <h2>Dental treatments</h2>
              <ul className="ul-check cols-2">
                {dental.map((s) => (
                  <li key={s.slug}><Link href={`/services/${s.slug}`}>{SEO_PAGES[`/services/${s.slug}`].crumb}</Link></li>
                ))}
              </ul>
            </div>
            <div className="col-lg-4">
              <h2>Doctor and lab</h2>
              <ul className="ul-check">
                <li><Link href="/services/general-practitioner">General practitioner (GP)</Link></li>
                <li><Link href="/services/laboratory">Blood tests and laboratory</Link></li>
              </ul>
              {doctors.length > 0 && (
                <>
                  <h2>Medical director</h2>
                  {doctors.map((d) => (
                    <p key={d.id}><Link href={`/dentists#${doctorSlug(d.name)}`}>{d.name}</Link></p>
                  ))}
                </>
              )}
              <p><Link href="/dentists">Meet all our doctors</Link></p>
            </div>
          </div>
        </div>
      </section>

      <section>
        <div className="container">
          <div className="row g-4 gx-5">
            <div className="col-lg-6">
              <h2>Visiting this clinic</h2>
              <FaqList items={faqs} />
            </div>
            <div className="col-lg-6">
              <h2>Map</h2>
              <iframe className="nz-clinic-map" src={clinic.mapEmbedUrl} loading="lazy" title={`Map: ${clinic.name}`} referrerPolicy="no-referrer-when-downgrade" />
              <p className="mt-3"><Link href="/branches">See all our clinics in Dubai</Link></p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
