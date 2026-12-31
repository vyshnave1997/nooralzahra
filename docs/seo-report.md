# SEO report: nooralzahra.ae

31 December 2026. No one can guarantee a #1 position on Google; this work removes what was holding the site back and gives each page one clear search topic.

## Summary

| Item | Result |
| --- | --- |
| Pages audited | 29 public pages, plus /crm |
| Pages now | 31: 30 in the sitemap and 1 hidden from search |
| New pages | /branches/al-ghubaiba, /branches/deira, a 404 page |
| Moved | /blog/single → /blog/tips-for-healthy-teeth (permanent redirect) |
| Metadata | Unique title, description and H1 on every page |
| Schema | Valid JSON on every page and every internal reference resolves. Not yet run through Google's Rich Results Test, which needs the live site |
| Links | No broken internal links or missing images |

## Issues found

| Priority | Issue | Status |
| --- | --- | --- |
| Critical | Sample content from the template was live: lorem ipsum comments, "waste management" posts, a made-up blog author | Removed |
| Critical | Reviews named dentists who don't work at the clinic, and one said "Dr. [Name]" | Removed; /testimonials hidden from search |
| Critical | The third clinic is called "Dubai Internet City", but its address and map are in Dubai International City | **Needs the owner** |
| High | Hreflang tags pointed to ?lang= addresses that serve the same English page | Removed |
| High | Claims the team page doesn't support ("board-certified orthodontists", "guaranteed results", "thousands of patients") | Reworded |
| High | Seven pages had no internal links to them | Six linked; /testimonials left unlinked on purpose |
| High | Titles up to 100 characters; the same 70 keywords on every page | Rewritten; keyword tags removed (Google ignores them) |
| High | Five blog cards opened the wrong article | Removed |
| High | Icon-font files blocked the first paint; photos of 1–2 MB | Fixed |
| Medium | Invalid schema (doctors' job titles as qualifications, unsupported properties) | Rebuilt |
| Medium | The same five questions on six pages | Each page has its own |
| Medium | Two wisdom tooth statements were not supported by current guidance | Corrected |
| Medium | Empty alt text on 21 gallery photos | Written from the photos |
| Medium | The sitemap gave every page today's date on each build | Fixed date, updated by hand |

## AI search (AISEO and GEO)

All 14 treatment pages have a short direct answer, who it suits, limits and risks, aftercare, related treatments and, except the GP page, named sources. Six have a comparison table. /llms.txt and /llms-full.txt include the same facts. AI crawlers are allowed in robots.txt.

FAQ markup is on /faq only: Google stopped showing FAQ results in May 2026.

## Core Web Vitals (Lighthouse, simulated slow phone, local server)

| Page | LCP before the speed fixes | LCP now | CLS | Blocking time |
| --- | --- | --- | --- | --- |
| Home | 15.8 s | 8.7 s | 0 | 0 ms |
| Dental implants | 12.7 s | 7.1 s | 0 | 0 ms |

LCP is still well above Google's 2.5 s target. What remains is the old template: about 800 KB of jQuery plugins, 600 KB of theme CSS and a 525 KB icon font. INP can only be measured with real visitors.

`next/image` was not used, because CLAUDE.md forbids it; images were compressed and sized by hand.

## What the clinic needs to do

1. Confirm the third clinic: Internet City or International City. Then correct it everywhere, including the doctors' titles, and add its page.
2. Have a dentist and the GP check `data/treatment-guides.ts` and the questions on the category pages before publishing.
3. Check the remaining reviews, the "4.9 Google rating", and the doctors' awards and certificates. Remove any that can't be proven.
4. Remove staff documents from the public folder: `images/DOC/aswathi.pdf` (a CV) and two bios in `images/team/`. They are now kept out of search, but anyone with the link can open them.
5. Confirm that the clinic really offers sedation, surgical orthodontics, 3D imaging and payment plans, as the pages say.

## After launch

- **Search Console:** submit /sitemap.xml, then test one treatment page and one clinic page in the Rich Results Test.
- **Google Business Profile:** one per clinic, with exactly the same name, address and phone as the site. Link each to its own page. Main category "Dental clinic"; add services, hours and new photos.
- **Reviews:** ask every patient for a Google review after the visit, without offering anything in return, and answer all of them.
- **Languages:** separate Arabic addresses (/ar/…) are the biggest opportunity left. Today Google sees only the English text.
- **Content:** a page for emergency dental care and one for gum treatment, once the clinic confirms what it offers; a page per doctor with licence details; prices, if the clinic wants to publish them.
- **Speed:** replace the old template's plugins and icon fonts.
- **Popup:** the promotion opens after 6 seconds. Google can rank pages lower for popups that cover the content on phones; a small banner is safer.

## Every page

| Page | Primary keyword | Secondary keywords | SEO title | Meta description | H1 | Schema (plus clinic and website on every page) | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| / | dental clinic in Dubai | dentist in Dubai, dentist open late Dubai, dentist open on weekends Dubai, dentist and GP Dubai | Dental Clinic in Dubai \| Dentist & GP \| Noor Alzahra | Dental clinic in Dubai with a GP and blood tests, near Al Ghubaiba Metro and in Deira. Open every day, 10 AM – 10:30 PM. Book online or on WhatsApp. | Dentist, GP & lab in Dubai: smiles that feel at home. | WebPage | Done |
| /about | Noor Alzahra clinic | about Noor Alzahra dental clinic, Noor Al Zahra clinic Dubai | About Our Dental & Medical Clinic in Dubai \| Noor Alzahra | Meet Noor Alzahra: a Dubai dental and medical clinic with its own dentists, GP and blood tests. Read about our founder, our team and how we care for you. | About Noor Alzahra Clinic | AboutPage, BreadcrumbList | Done |
| /dentists | dentists in Dubai | female dentist Dubai, prosthodontist Dubai, Malayalam speaking dentist Dubai, Hindi speaking dentist Dubai | Our Dentists & GP in Dubai \| Noor Alzahra | Meet the dentists and GP at Noor Alzahra in Dubai. See each doctor’s qualifications, experience and areas of interest, then book the one who suits you. | Our Dentists and GP in Dubai | CollectionPage, BreadcrumbList, Person | Done |
| /branches | Noor Alzahra clinic locations | dental clinics in Dubai near me, dental and medical clinic Dubai | Our Clinics in Dubai: Addresses & Hours \| Noor Alzahra | Find your nearest Noor Alzahra clinic in Dubai. Addresses, phone numbers, maps and opening hours for all three clinics, each with dentistry, a GP and lab. | Our clinics in Dubai | CollectionPage, BreadcrumbList | Done |
| /branches/al-ghubaiba | dentist near Al Ghubaiba Metro | dental clinic Al Fahidi, dentist Bur Dubai, dental clinic Al Souq Al Kabeer | Dentist near Al Ghubaiba Metro, Al Fahidi \| Noor Alzahra | Dental clinic near Al Ghubaiba Metro Station in Al Fahidi, Dubai. Dentistry, GP and blood tests, open every day 10 AM – 10:30 PM. Call +971 56 296 8753. | Dental Clinic near Al Ghubaiba Metro, Al Fahidi | MedicalWebPage, BreadcrumbList | Done |
| /branches/deira | dentist in Deira | dental clinic Deira, dental clinic Al Daghaya, GP clinic Deira, blood test Deira | Dentist in Deira, Dubai: Al Sabkha Road \| Noor Alzahra | Dental clinic in Deira on Al Sabkha Road, Al Daghaya. Dentistry, GP and blood tests, open every day 10 AM – 10:30 PM. Call or WhatsApp +971 52 719 6363. | Dental Clinic in Deira, Dubai | MedicalWebPage, BreadcrumbList | Done |
| /contact | book dentist appointment Dubai | dentist WhatsApp Dubai, Noor Alzahra phone number | Book a Dentist Appointment in Dubai \| Noor Alzahra | Book a dentist or GP appointment in Dubai by phone, WhatsApp or online form. Phone numbers and addresses for every Noor Alzahra clinic. Open every day. | Contact Us and Book an Appointment | ContactPage, BreadcrumbList | Done |
| /faq | dental FAQ | how often should I visit the dentist, what to do in a dental emergency, options for replacing missing teeth | Dental FAQ: Your Questions Answered \| Noor Alzahra | Clear answers to common questions about dental check-ups, emergencies, children’s teeth, missing teeth, whitening and visiting Noor Alzahra in Dubai. | Dental Questions and Answers | FAQPage, BreadcrumbList, Question | Done |
| /gallery | dental clinic photos Dubai | Noor Alzahra clinic photos | Clinic Photos: Reception & Treatment Rooms \| Noor Alzahra | See inside Noor Alzahra in Dubai before you visit: photos of our reception, waiting area, dental treatment rooms and equipment. | Inside Our Dubai Clinic | ImageGallery, BreadcrumbList | Done |
| /testimonials | Noor Alzahra reviews | – | Patient Reviews \| Noor Alzahra | What patients say about their visits to Noor Alzahra Dental Clinic in Dubai. | Patient Reviews | WebPage, BreadcrumbList | Hidden from search (noindex) |
| /blog | dental health blog | dental tips, oral hygiene advice | Dental Health Blog & Treatment Guides \| Noor Alzahra | Practical advice on brushing, flossing, diet and check-ups from Noor Alzahra Dental Clinic in Dubai, with links to our guides for each treatment. | Dental Health Blog | CollectionPage, BreadcrumbList | Done |
| /blog/tips-for-healthy-teeth | tips for healthy teeth | how to keep teeth healthy, how to prevent cavities, oral hygiene tips | 10 Tips for Healthy Teeth and Gums \| Noor Alzahra | Ten simple habits for healthier teeth and gums: how to brush and floss, what to eat and drink, when to see a dentist and how to whiten teeth safely. | 10 Easy Tips for Healthy Teeth and a Brighter Smile | WebPage, BreadcrumbList, BlogPosting | Done |
| /services | dental services Dubai | dental treatments Dubai, dental and medical clinic services | Dental & Medical Services in Dubai \| Noor Alzahra | All treatments at Noor Alzahra in Dubai: implants, braces, Hollywood smile, whitening, root canal, crowns, cleaning and kids’ dentistry, plus GP and lab. | Dental and Medical Services in Dubai | CollectionPage, BreadcrumbList | Done |
| /services/general-dentistry | general dentist Dubai | dental check-up Dubai, family dentist Dubai, emergency dentist Dubai, gum treatment Dubai | General Dentist in Dubai: Check-ups & Care \| Noor Alzahra | General dentistry in Dubai for adults and children: check-ups, digital X-rays, fillings, extractions, gum care and same-day help for dental pain. | General Dentistry in Dubai | MedicalWebPage, BreadcrumbList | Done |
| /services/cosmetic-dentistry | cosmetic dentistry Dubai | cosmetic dentist Dubai, smile makeover Dubai, dental bonding Dubai | Cosmetic Dentistry in Dubai: Your Options \| Noor Alzahra | Compare cosmetic dentistry options in Dubai: whitening, veneers, bonding, contouring, aligners and full smile makeovers, and learn what each one can do. | Cosmetic Dentistry in Dubai | MedicalWebPage, BreadcrumbList | Done |
| /services/preventive-dentistry | preventive dentistry Dubai | fluoride treatment Dubai, dental sealants Dubai | Preventive Dentistry in Dubai \| Noor Alzahra | Preventive dentistry in Dubai for children and adults: regular exams, fluoride, dental sealants and home-care advice that help stop decay before it starts. | Preventive Dentistry in Dubai | MedicalWebPage, BreadcrumbList | Done |
| /services/restorative-dentistry | restorative dentistry Dubai | missing teeth replacement Dubai, full mouth rehabilitation Dubai, inlays and onlays Dubai | Restorative Dentistry in Dubai \| Noor Alzahra | Restorative dentistry in Dubai to repair or replace teeth: fillings, inlays, crowns, bridges, implants, dentures and root canal treatment in one clinic. | Restorative Dentistry in Dubai | MedicalWebPage, BreadcrumbList | Done |
| /services/dental-implants | dental implants Dubai | tooth implant Dubai, implant vs bridge, زراعة الأسنان دبي | Dental Implants in Dubai \| Noor Alzahra | Dental implants in Dubai to replace missing teeth. Learn how the treatment works, who it suits, the risks, and how implants compare with bridges and dentures. | Dental Implants in Dubai | MedicalWebPage, BreadcrumbList, Service, MedicalProcedure | Done; medical review pending |
| /services/orthodontics | braces Dubai | clear aligners Dubai, Invisalign Dubai, orthodontics Dubai, تقويم الأسنان دبي | Braces & Clear Aligners in Dubai \| Noor Alzahra | Braces and clear aligners in Dubai for children, teens and adults. Compare metal, ceramic and aligner options, how long treatment takes and how to care for them. | Orthodontics in Dubai: Braces and Clear Aligners | MedicalWebPage, BreadcrumbList, Service, MedicalProcedure | Done; medical review pending |
| /services/pediatric-dentistry | kids dentist Dubai | pediatric dentistry Dubai, child’s first dental visit, طبيب أسنان أطفال دبي | Kids’ Dentist in Dubai: Gentle Care \| Noor Alzahra | Gentle children’s dentistry in Dubai, from the first tooth to the teenage years: check-ups, fluoride, sealants, fillings and tips for a calm first visit. | Children’s Dentistry in Dubai | MedicalWebPage, BreadcrumbList, Service, MedicalProcedure | Done; medical review pending |
| /services/hollywood-smile | Hollywood smile Dubai | veneers Dubai, porcelain veneers Dubai, ابتسامة هوليود دبي | Hollywood Smile & Veneers in Dubai \| Noor Alzahra | Hollywood smile and veneers in Dubai: what the treatment involves, how many visits it takes, how long veneers last, the limits and the alternatives. | Hollywood Smile in Dubai | MedicalWebPage, BreadcrumbList, Service, MedicalProcedure | Done; medical review pending |
| /services/teeth-whitening | teeth whitening Dubai | professional teeth whitening Dubai, laser teeth whitening Dubai, تبييض الأسنان دبي | Teeth Whitening in Dubai \| Noor Alzahra | Professional teeth whitening in Dubai, done by a dentist. Find out who it suits, how long results last, what it cannot whiten and how to avoid sensitivity. | Teeth Whitening in Dubai | MedicalWebPage, BreadcrumbList, Service, MedicalProcedure | Done; medical review pending |
| /services/scaling-polishing | teeth cleaning Dubai | scaling and polishing Dubai, tartar removal Dubai, تنظيف الأسنان دبي | Teeth Cleaning in Dubai: Scaling & Polishing \| Noor Alzahra | Teeth cleaning in Dubai: scaling removes hardened tartar and polishing lifts surface stains. See what happens, how often you need it and how to care after. | Teeth Cleaning in Dubai: Scaling and Polishing | MedicalWebPage, BreadcrumbList, Service, MedicalProcedure | Done; medical review pending |
| /services/root-canal-treatment | root canal treatment Dubai | root canal dentist Dubai, signs you need a root canal, root canal vs extraction, علاج العصب دبي | Root Canal Treatment in Dubai \| Noor Alzahra | Root canal treatment in Dubai to save an infected tooth. Learn the signs you may need one, what happens at each visit, recovery and the alternatives. | Root Canal Treatment in Dubai | MedicalWebPage, BreadcrumbList, Service, MedicalProcedure | Done; medical review pending |
| /services/crowns-bridges | dental crowns Dubai | dental bridge Dubai, zirconia crown Dubai, crown vs bridge, تيجان الأسنان دبي | Dental Crowns & Bridges in Dubai \| Noor Alzahra | Dental crowns and bridges in Dubai, in zirconia and porcelain. Learn the difference, which one you may need, how long they last and how to look after them. | Dental Crowns and Bridges in Dubai | MedicalWebPage, BreadcrumbList, Service, MedicalProcedure | Done; medical review pending |
| /services/tooth-filling | tooth filling Dubai | composite filling Dubai, cavity treatment Dubai, حشو الأسنان دبي | Tooth Filling in Dubai: White Fillings \| Noor Alzahra | Tooth-coloured fillings in Dubai to repair decay and small chips. See how long a filling takes, how long it lasts and when a crown is the better choice. | Tooth Fillings in Dubai | MedicalWebPage, BreadcrumbList, Service, MedicalProcedure | Done; medical review pending |
| /services/tooth-extraction | tooth extraction Dubai | tooth removal Dubai, tooth extraction aftercare, خلع الأسنان دبي | Tooth Extraction in Dubai \| Noor Alzahra | Tooth extraction in Dubai under local anaesthetic. Find out when a tooth needs to come out, what recovery is like, warning signs and how to replace the tooth. | Tooth Extraction in Dubai | MedicalWebPage, BreadcrumbList, Service, MedicalProcedure | Done; medical review pending |
| /services/wisdom-tooth-removal | wisdom tooth removal Dubai | impacted wisdom tooth Dubai, wisdom tooth recovery, خلع ضرس العقل دبي | Wisdom Tooth Removal in Dubai \| Noor Alzahra | Wisdom tooth removal in Dubai for painful or impacted teeth. Learn when removal is needed, what surgery involves, recovery time and possible complications. | Wisdom Tooth Removal in Dubai | MedicalWebPage, BreadcrumbList, Service, MedicalProcedure | Done; medical review pending |
| /services/dentures | dentures Dubai | full dentures Dubai, partial dentures Dubai, طقم أسنان دبي | Dentures in Dubai: Full & Partial \| Noor Alzahra | Full and partial dentures in Dubai, made to fit your mouth. Learn how they are made, what to expect at first, daily care and when to have them checked. | Dentures in Dubai | MedicalWebPage, BreadcrumbList, Service, MedicalProcedure | Done; medical review pending |
| /services/general-practitioner | GP in Dubai | family doctor Dubai, general practitioner Dubai, walk-in doctor Dubai, طبيب عام دبي | GP in Dubai: See a Family Doctor \| Noor Alzahra | See a GP in Dubai seven days a week, 10 AM – 10:30 PM. Everyday illnesses, check-ups, diabetes and blood pressure care, with blood tests at the same visit. | General Practitioner (GP) in Dubai | MedicalWebPage, BreadcrumbList, Service | Done; medical review pending |
| /services/laboratory | blood test Dubai | medical laboratory Dubai, vitamin D test Dubai, health check-up Dubai, تحليل دم دبي | Blood Tests in Dubai: Lab & Health Checks \| Noor Alzahra | Blood tests in Dubai at every Noor Alzahra clinic: CBC, sugar and HbA1c, cholesterol, thyroid, vitamin D and more. How to prepare and when results are ready. | Blood Tests and Laboratory in Dubai | MedicalWebPage, BreadcrumbList, Service | Done; medical review pending |