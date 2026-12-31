import { clinicsData } from '@/data/clinics';
import { dentistsData, doctorSlug } from '@/data/dentists';
import { servicesData } from '@/data/services';
import { TREATMENT_GUIDES } from '@/data/treatment-guides';
import en from '@/lib/i18n/en';
import { AREAS_SERVED, DEFAULT_DESCRIPTION, EMAIL, HOURS_TEXT, PHONE, SITE_NAME, SITE_URL, WHATSAPP } from '@/lib/seo';

/** Plain-text guides for AI assistants (llmstxt.org format), built from the site's own data. */
const u = (p: string) => `${SITE_URL}${p}`;
const dental = servicesData.filter((s) => s.category !== 'medical');
const medical = servicesData.filter((s) => s.category === 'medical');

/** Degrees only (the qualification line also repeats job titles). */
const degrees = (q: string) => {
  const list = q.split(' / ').filter((x) => /Bachelor|Master|BDS|MDS|MBBS|Fellowship|Diploma/.test(x));
  return list.length ? ` ${list.join('; ')}.` : '';
};

function facts() {
  return [
    '## Key facts',
    '',
    `- What: dental clinic group in Dubai, UAE, with a General Practitioner (GP) and blood tests at every clinic.`,
    `- Opening hours: ${HOURS_TEXT} (all clinics).`,
    `- Phone and WhatsApp: ${PHONE} (${WHATSAPP})`,
    `- Email: ${EMAIL}`,
    `- Languages spoken: English, Arabic, Hindi, Malayalam, French. The website is available in all five.`,
    `- Booking: online at ${u('/contact')}, by phone or WhatsApp, or in the live chat on any page.`,
    '',
    '## Clinics',
    '',
    ...clinicsData
      .filter((c) => c.address || c.area.en)
      .map((c) =>
        c.address
          ? `- ${c.name} (${c.area.en}): ${c.address}. Phone ${c.phone}.${c.mapUrl ? ` Map: ${c.mapUrl}` : ''}${c.page ? ` Details: ${u(`/branches/${c.id}`)}` : ''}`
          : `- ${c.name} (${c.area.en}): address coming soon. Phone ${c.phone}.`,
      ),
    ...(clinicsData.some((c) => c.openingSoon) ? [`- A further clinic is opening soon; see ${u('/branches')}.`] : []),
    `- Areas served: ${AREAS_SERVED.join(', ')} and other parts of Dubai.`,
    '',
    '## Doctors',
    '',
    ...dentistsData.map((d) => `- [${d.name}](${u(`/dentists#${doctorSlug(d.name)}`)}): ${d.role}.${degrees(d.qualification)}`),
  ];
}

export function llmsTxt() {
  return [
    `# ${SITE_NAME}`,
    '',
    `> ${DEFAULT_DESCRIPTION}`,
    '',
    ...facts(),
    '',
    '## Dental treatments',
    '',
    ...dental.map((s) => `- [${s.title}](${u(`/services/${s.slug}`)}): ${s.shortDescription}`),
    '',
    '## Medical care',
    '',
    ...medical.map((s) => `- [${s.title}](${u(`/services/${s.slug}`)}): ${s.shortDescription}`),
    '',
    '## Pages',
    '',
    `- [Home](${u('/')}): overview, opening hours, treatments and the team`,
    `- [All services](${u('/services')})`,
    `- [Our clinics](${u('/branches')}): addresses, maps and directions`,
    `- [Our doctors](${u('/dentists')}): the dentists and GP, with qualifications and bios`,
    `- [About us](${u('/about')})`,
    `- [FAQ](${u('/faq')})`,
    `- [Blog and treatment guides](${u('/blog')})`,
    `- [Contact and booking](${u('/contact')})`,
    '',
    '## Optional',
    '',
    `- [Full details for every treatment, including procedure steps and FAQs](${u('/llms-full.txt')})`,
    '',
  ].join('\n');
}

export function llmsFullTxt() {
  const out = [`# ${SITE_NAME}: full guide`, '', `> ${DEFAULT_DESCRIPTION}`, '', ...facts(), ''];
  out.push('## Frequently asked questions', '');
  for (const f of en.faq.items) out.push(`### ${f.q}`, '', f.a, '');
  for (const s of servicesData) {
    out.push(`## ${s.title}`, '', `URL: ${u(`/services/${s.slug}`)}`, '', TREATMENT_GUIDES[s.slug].answer, '', s.aboutDescription, '');
    const g = TREATMENT_GUIDES[s.slug];
    out.push('Who it is for:', '', ...g.suits.map((x) => `- ${x}`), '', 'Limits and risks:', '', ...g.limits.map((x) => `- ${x}`), '', `${g.aftercareTitle || 'Aftercare'}:`, '', ...g.aftercare.map((x) => `- ${x}`), '');
    if (g.sources.length) out.push('Sources:', '', ...g.sources.map((x) => `- ${x.label}: ${x.url}`), '');
    if (s.procedure.length) out.push('What happens:', '', ...s.procedure.map((p, i) => `${i + 1}. ${p}`), '');
    if (s.keyBenefits.length) out.push('Benefits:', '', ...s.keyBenefits.map((b) => `- ${b}`), '');
    for (const f of s.faqs) out.push(`**${f.question}** ${f.answer}`, '');
  }
  return out.join('\n');
}
