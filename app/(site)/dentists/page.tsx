import ExpandableBio from '@/components/ExpandableBio';
import JsonLd from '@/components/JsonLd';
import PageHeader from '@/components/PageHeader';
import { dentistsData } from '@/data/dentists';
import { metaFor, pageLd, teamLd } from '@/lib/seo';

export const metadata = metaFor('/dentists');

export default function Dentists() {
  const dentists = dentistsData;

  return (
    <>
      <JsonLd data={pageLd('/dentists', { mainEntity: teamLd(dentistsData) })} />
      <PageHeader path="/dentists" />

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
                      <img src={doc.image} className="w-100 rounded" alt={`${doc.name}, ${doc.role}`} loading={doc.id > 1 ? 'lazy' : undefined} />
                    </div>
                    <div className="col-md-8">
                      <div className="h-100 p-40">
                        <h2 className="mb-0 fs-32">{doc.name}</h2>
                        <p className="id-color">{doc.role}</p>

                        <h3 className="fs-20">Qualification</h3>
                        <p>{doc.qualification}</p>

                        {doc.bio && (
                          <div className="mb-4">
                            <h3 className="fs-20">About</h3>
                            <ExpandableBio bio={doc.bio} />
                          </div>
                        )}

                        {doc.certifications.length > 0 && (
                          <>
                            <h3 className="fs-20">{doc.listTitle || 'Certifications'}</h3>
                            <ul className="ul-check">
                              {doc.certifications.map((cert, index) => (
                                <li key={index}>{cert}</li>
                              ))}
                            </ul>
                          </>
                        )}

                        {doc.awards.length > 0 && (
                          <>
                            <h3 className="fs-20">Awards</h3>
                            <ul className="ul-check">
                              {doc.awards.map((award, index) => (
                                <li key={index}>{award}</li>
                              ))}
                            </ul>
                          </>
                        )}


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
