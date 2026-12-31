import Link from 'next/link';
import { clinicsData } from '@/data/clinics';
import { SEO_PAGES } from '@/data/seo-pages';
import { TREATMENT_GUIDES } from '@/data/treatment-guides';

const List = ({ items }: { items: string[] }) => (
  <ul className="ul-check">{items.map((x) => <li key={x}>{x}</li>)}</ul>
);

/** Patient information on a treatment page: short answer, who it suits, limits, aftercare, comparison and sources. */
export default function TreatmentGuide({ slug }: { slug: string }) {
  const g = TREATMENT_GUIDES[slug];
  if (!g) return null;
  const name = SEO_PAGES[`/services/${slug}`].crumb;

  return (
    <section className="nz-guide" aria-label={`${name}: patient guide`}>
      <div className="container">
        <div className="nz-guide-answer">
          <h2>{name}: the short answer</h2>
          <p>{g.answer}</p>
        </div>

        <div className="row g-4 gx-5">
          <div className="col-lg-4">
            <h3>Who is it for?</h3>
            <List items={g.suits} />
          </div>
          <div className="col-lg-4">
            <h3>What are the limits and risks?</h3>
            <ul className="nz-guide-limits">{g.limits.map((x) => <li key={x}>{x}</li>)}</ul>
          </div>
          <div className="col-lg-4">
            <h3>{g.aftercareTitle || 'How do I look after it?'}</h3>
            <List items={g.aftercare} />
          </div>
        </div>

        {g.compare && (
          <div className="nz-guide-compare">
            <h3 id="compare">{g.compare.title}</h3>
            <div className="nz-table-wrap" tabIndex={0} role="region" aria-labelledby="compare">
              <table className="nz-table">
                <thead>
                  <tr>{g.compare.head.map((h, i) => (h ? <th key={h} scope="col">{h}</th> : <td key={i} />))}</tr>
                </thead>
                <tbody>
                  {g.compare.rows.map(([head, ...cells]) => (
                    <tr key={head}>
                      <th scope="row">{head}</th>
                      {cells.map((c, i) => <td key={i}>{c}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <div className="nz-guide-foot">
          <p>
            <strong>Related treatments:</strong>{' '}
            {g.related.map((s, i) => (
              <span key={s}>{i > 0 && ', '}<Link href={`/services/${s}`}>{SEO_PAGES[`/services/${s}`].crumb}</Link></span>
            ))}
          </p>
          <p>
            <strong>Where:</strong> available at every clinic, including{' '}
            {clinicsData.filter((c) => c.page).map((c, i) => (
              <span key={c.id}>{i > 0 && ' and '}<Link href={`/branches/${c.id}`}>{c.page!.linkText}</Link></span>
            ))}
            . <Link href="/branches">See all clinics</Link> or <Link href="/dentists">meet our doctors</Link>.
          </p>
          {g.sources.length > 0 && (
            <p>
              <strong>Sources:</strong>{' '}
              {g.sources.map((s, i) => (
                <span key={s.url}>{i > 0 && '; '}<a href={s.url} target="_blank" rel="noopener noreferrer">{s.label}</a></span>
              ))}
            </p>
          )}
          <p className="nz-guide-note">This is general information and doesn’t replace an examination. Your dentist or doctor will advise you on your own case.</p>
        </div>
      </div>
    </section>
  );
}
