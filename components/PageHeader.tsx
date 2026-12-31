import Link from 'next/link';
import { SEO_PAGES } from '@/data/seo-pages';
import { trail } from '@/lib/seo';

/** No entrance animation here: the title would stay hidden until the scripts have loaded. Title band of an inner page: the H1 and the breadcrumb, both from data/seo-pages.ts. */
export default function PageHeader({ path, subtitle }: { path: string; subtitle?: string }) {
  const crumbs = trail(path);
  return (
    <section id="subheader" className="bg-color-op-1 text-center">
      <div className="container relative z-2">
        <div className="row align-items-center">
          <div className="col-lg-12">
            <h1>{SEO_PAGES[path].h1}</h1>
            {subtitle && <h2 className="wow fadeInUp" data-wow-delay=".2s">{subtitle}</h2>}
            <div className="border-bottom my-3"></div>
            <nav aria-label="Breadcrumb">
              <ul className="crumb">
                {crumbs.map((c, i) =>
                  i < crumbs.length - 1
                    ? <li key={c.path}><Link href={c.path}>{c.name}</Link></li>
                    : <li key={c.path} className="active" aria-current="page">{c.name}</li>,
                )}
              </ul>
            </nav>
          </div>
        </div>
      </div>
    </section>
  );
}
