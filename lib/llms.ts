import { clinicsData } from '@/data/clinics';
import { servicesData } from '@/data/services';
import en from '@/lib/i18n/en';
import { DEFAULT_DESCRIPTION, EMAIL, HOURS_TEXT, PHONE, SITE_NAME, SITE_URL, WHATSAPP } from '@/lib/seo';

/** Plain-text guides for AI assistants (llmstxt.org format), built from the site's own data. */
const u = (p: string) => `${SITE_URL}${p}`;
const dental = servicesData.filter((s) => s.category !== 'medical');
const medical = servicesData.filter((s) => s.category === 'medical');
const clinics = clinicsData.filter((c) => c.address);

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
    ...clinics.map((c) => `- ${c.name}: ${c.address}. Phone ${c.phone}.${c.mapUrl ? ` Map: ${c.mapUrl}` : ''}`),
    `- More clinics are opening; see ${u('/branches')}.`,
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
    `- [Our dentists](${u('/dentists')}): the dental team and their specialties`,
    `- [About us](${u('/about')})`,
    `- [FAQ](${u('/faq')})`,
    `- [Patient reviews](${u('/testimonials')})`,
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
    out.push(`## ${s.title}`, '', `URL: ${u(`/services/${s.slug}`)}`, '', s.heroDescription, '', s.aboutDescription, '');
    if (s.procedure.length) out.push('What happens:', '', ...s.procedure.map((p, i) => `${i + 1}. ${p}`), '');
    if (s.keyBenefits.length) out.push('Benefits:', '', ...s.keyBenefits.map((b) => `- ${b}`), '');
    for (const f of s.faqs) out.push(`**${f.question}** ${f.answer}`, '');
  }
  return out.join('\n');
}
