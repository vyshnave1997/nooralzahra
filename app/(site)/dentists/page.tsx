import Link from 'next/link';
import ExpandableBio from '@/components/ExpandableBio';
import JsonLd from '@/components/JsonLd';
import { dentistsData } from '@/data/dentists';
import { breadcrumbLd, pageMeta, teamLd } from '@/lib/seo';

export const metadata = pageMeta({
  path: "/dentists",
  title: "Our Doctors: Dentists & GP in Dubai",
  description: "Meet the Noor Alzahra dental team in Dubai: experienced general, cosmetic and restorative dentists and a general practitioner (GP), speaking English, Arabic, Hindi and Malayalam.",
  keywords: ["dentists in Dubai","cosmetic dentist Dubai","general dentist Dubai","female dentist Dubai","female doctor Dubai","prosthodontist Dubai","GP Dubai Internet City","dentist Dubai Internet City"],
});

export default function Dentists() {
  const dentists = dentistsData;

  return (
    <>
      <JsonLd data={[teamLd(dentistsData), breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Our doctors', path: '/dentists' }])]} />
      <section id="subheader" className="bg-color-op-1 text-center">
        <div className="container relative z-2">
          <div className="row align-items-center">
            <div className="col-lg-12">
              <h1 className="wow fadeInUp">Our Team</h1>
              <div className="border-bottom my-3"></div>
              <ul className="crumb wow fadeInDown">
                <li><Link href="/">Home</Link></li>
                <li className="active">Our Team</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section>
        <div className="container">
          <div className="row g-4 gy-5">
            {dentists.map((doc) => (
              <div 
                className="col-md-12" 
                key={doc.id} 
                id={doc.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')}
                style={{ scrollMarginTop: '120px' }}
              >
                <div className="bg-light rounded-1 relative overflow-hidden">
                  <div className="abs end-0 bottom-0 p-5 fs-150 fw-bold op-1 lh-1 id-color">
                    {doc.id}
                  </div>
                  <div className="row g-0 align-items-center">
                    <div className="col-md-4">
                      <img src={doc.image} className="w-100 rounded" alt={doc.name} />
                    </div>
                    <div className="col-md-8">
                      <div className="h-100 p-40">
                        <h3 className="mb-0">{doc.name}</h3>
                        <p className="id-color">{doc.role}</p>

                        <h4>Qualification</h4>
                        <p>{doc.qualification}</p>

                        {doc.bio && (
                          <div className="mb-4">
                            <h4>About</h4>
                            <ExpandableBio bio={doc.bio} />
                          </div>
                        )}

                        {doc.certifications.length > 0 && (
                          <>
                            <h4>{doc.listTitle || 'Certifications'}</h4>
                            <ul className="ul-check">
                              {doc.certifications.map((cert, index) => (
                                <li key={index}>{cert}</li>
                              ))}
                            </ul>
                          </>
                        )}

                        {doc.awards.length > 0 && (
                          <>
                            <h4>Awards</h4>
                            <ul className="ul-check">
                              {doc.awards.map((award, index) => (
                                <li key={index}>{award}</li>
                              ))}
                            </ul>
                          </>
                        )}

                        <div className="sc-icons mt-4">
                          <Link href="#"><i className="fa-brands fa-facebook-f"></i></Link>
                          <Link href="#"><i className="fa-brands fa-x-twitter"></i></Link>
                          <Link href="#"><i className="fa-brands fa-youtube"></i></Link>
                        </div>

                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
