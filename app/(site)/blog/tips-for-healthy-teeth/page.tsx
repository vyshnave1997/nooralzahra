import Link from 'next/link';
import JsonLd from '@/components/JsonLd';
import PageHeader from '@/components/PageHeader';
import { SEO_PAGES } from '@/data/seo-pages';
import { ORG_ID, SITE_URL, metaFor, pageLd } from '@/lib/seo';

const PATH = '/blog/tips-for-healthy-teeth';

export const metadata = metaFor(PATH, 'article');

export default function BlogSingle() {
  return (
    <>
      <JsonLd
        data={[
          pageLd(PATH),
          {
            '@context': 'https://schema.org',
            '@type': 'BlogPosting',
            '@id': `${SITE_URL}${PATH}#article`,
            headline: SEO_PAGES[PATH].h1,
            description: SEO_PAGES[PATH].description,
            image: `${SITE_URL}/images/misc/l6-1200.webp`,
            mainEntityOfPage: { '@id': `${SITE_URL}${PATH}#webpage` },
            author: { '@id': ORG_ID },
            publisher: { '@id': ORG_ID },
            inLanguage: 'en',
          },
        ]}
      />
      <PageHeader path={PATH} />

      <section>
        <div className="container">
          <div className="row gx-5">
            <div className="col-lg-8">
              <div className="blog-read">
                <div className="post-text">
                  <p>A bright, confident smile isn’t just about looks—it’s a sign of good oral health and self-care. Whether you’re trying to maintain pearly whites or improve your dental routine, small daily habits can make a big difference. Here are 10 easy tips to help you keep your smile healthy and radiant.</p>

                  <img src="/images/misc/l6-1200.webp" width={1200} height={763} className="w-100 mb-4 rounded-1" alt="Father and son brushing their teeth together" />

                  <ol className="ol-style-1">
                    <li><h2 className="fs-20">Brush Twice a Day—Properly</h2>
                      Brushing your teeth in the morning and before bed is essential. Use a soft-bristled toothbrush and fluoride toothpaste. Take at least two minutes, making sure to clean all surfaces of your teeth gently but thoroughly.
                    </li>
                    <li><h2 className="fs-20">Don’t Forget to Floss</h2>
                      Flossing removes plaque and food particles between teeth that brushing alone can’t reach. Daily flossing helps prevent gum disease and cavities, especially in those hard-to-reach spots.
                    </li>
                    <li><h2 className="fs-20">Use Mouthwash for Extra Protection</h2>
                      An antimicrobial or fluoride mouthwash can help reduce plaque, fight bad breath, and strengthen enamel. Use it at a different time from brushing, so it doesn’t wash away the fluoride in your toothpaste.
                    </li>
                    <li><h2 className="fs-20">Limit Sugary and Acidic Foods</h2>
                      Sugar feeds harmful bacteria in your mouth, while acidic foods and drinks can erode enamel. Reduce consumption of soda, candy, and citrus fruits, and rinse your mouth with water afterward if you do indulge.
                    </li>
                    <li><h2 className="fs-20">Stay Hydrated</h2>
                      Drinking plenty of water helps wash away food debris and bacteria. It also promotes saliva production, which naturally protects your teeth and gums.
                    </li>
                    <li><h2 className="fs-20">Eat a Tooth-Friendly Diet</h2>
                      Include crunchy fruits and vegetables like apples and carrots, which naturally clean your teeth. Dairy products are rich in calcium and phosphates that help strengthen enamel.
                    </li>
                    <li><h2 className="fs-20">Avoid Tobacco Products</h2>
                      Smoking and chewing tobacco stain teeth and increase the risk of gum disease and oral cancer. Quitting is one of the best things you can do for your overall and oral health.
                    </li>
                    <li><h2 className="fs-20">Visit Your Dentist Regularly</h2>
                      Don’t skip your biannual dental check-ups. Professional cleanings remove tartar buildup and your dentist can spot early signs of decay or gum disease before they become serious problems.
                    </li>
                    <li><h2 className="fs-20">Whiten Safely</h2>
                      If you’re looking for a brighter smile, consult your dentist before using whitening products. Some over-the-counter options can cause sensitivity or damage enamel if not used correctly.
                    </li>
                    <li><h2 className="fs-20">Protect Your Teeth</h2>
                      If you grind your teeth at night or play contact sports, use a mouthguard. This protects against unnecessary wear or injury that can affect the look and health of your smile.
                    </li>
                  </ol>
                </div>
              </div>

            </div>

            <div className="col-lg-4">
              <div className="widget">
                <h2 className="fs-24">Related care</h2>
                <ul className="ul-check">
                  <li><Link href="/services/scaling-polishing">Teeth cleaning</Link></li>
                  <li><Link href="/services/teeth-whitening">Teeth whitening</Link></li>
                  <li><Link href="/services/preventive-dentistry">Preventive dentistry</Link></li>
                  <li><Link href="/services/pediatric-dentistry">Children’s dentistry</Link></li>
                  <li><Link href="/faq">Dental questions and answers</Link></li>
                </ul>
              </div>

              <div className="widget">
                <h2 className="fs-24">Sources</h2>
                <ul className="ul-check">
                  <li><a href="https://www.nhs.uk/live-well/healthy-teeth-and-gums/how-to-keep-your-teeth-clean/" target="_blank" rel="noopener noreferrer">NHS: How to keep your teeth clean</a></li>
                  <li><a href="https://www.nhs.uk/conditions/gum-disease/" target="_blank" rel="noopener noreferrer">NHS: Gum disease</a></li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
