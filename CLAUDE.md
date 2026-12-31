# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev      # Website + live chat + /crm on localhost:3000 (node server.mjs)
npm run dev:site # Same site with plain `next dev` (chat included, no banner)
npm run build    # Production build
npm start        # Production server (node server.mjs --prod), after build. Vercel needs neither
npm run lint     # Run ESLint
```

There are no tests configured in this project.

## Architecture

This is a **Next.js 16 site** for Noor Alzahra Dental Clinic (Dubai). Everything, including the live chat and the `/crm` console, runs as plain Next.js and deploys to **Vercel** as is. The chat + CRM backend lives in `server/chat/` (plain ESM, stateless) and is served by two route handlers: `app/api/chat/[...path]` (widget: `/api/chat/visitor`, health `/api/chat/health`) and `app/api/admin/[...path]` (console: `/api/admin/live`, plus the REST endpoints under `/api/admin/*`). There are no WebSockets: browsers POST frames and poll for news every few seconds (`ChatLink` in `lib/chat.ts`). Each request may run on a different machine, so nothing lives in server memory: conversations, messages, staff presence, login attempts and a short-lived `events` feed (TTL 10 min) are all in MongoDB. Bot replies are posted just after the response with Next's `after()`. `server.mjs` is only a local wrapper around Next that prints a banner with the LAN address (`npm run dev` / `npm start`); Vercel doesn't use it. `next.config.ts` redirects `/chat` to `/crm`.

Public pages live in the `app/(site)/` route group (header, footer, widgets). `app/crm/` is the staff console (chat + CRM + staff), rendered without the site chrome. Settings for everything are in `.env.local` (template `.env.example`), loaded by `server.mjs` via `@next/env` before the chat module reads them. MongoDB holds staff accounts, sessions, chats and CRM contacts; `/api/contact` also saves enquiries there (`lib/crm.ts`). Code in `server/` and `server.mjs` is plain ESM JavaScript and is excluded from ESLint.

### Images

**Never use `next/image`** — `next.config.ts` sets `images: { unoptimized: true }` and the entire codebase uses plain `<img>` tags. Keep this pattern.

### SEO

- `data/seo-pages.ts` is the keyword map: title, description, H1, breadcrumb, primary keyword and schema type per path. **Every public page needs an entry**; it feeds `metaFor(path)`, `pageLd(path)`, `PageHeader` and the sitemap. Don't give two pages the same primary keyword.
- `lib/seo.ts` builds metadata and JSON-LD (linked by `@id`). FAQPage markup is on `/faq` only. No hreflang, because all languages share one URL.
- `data/treatment-guides.ts` holds the medical text shown by `TreatmentGuide`. A dentist must review changes. Every service slug needs an entry.
- `/branches/[slug]` exists for clinics with a `page` in `data/clinics.ts`.
- `/testimonials` is noindex until verified reviews replace the sample quotes. Never add rating or review markup for unverified reviews.
- Update `CONTENT_UPDATED` in `app/sitemap.ts` when page text changes.

### Static asset layer

The site wraps a legacy jQuery-based HTML template. All CSS, JS, fonts, and images live under `/public` and are loaded via plain `<link>` / `<script>` tags in `app/layout.tsx`. Bootstrap, Owl Carousel, Magnific Popup, Swiper, WOW.js, and icofont are all bundled in `/public/js/plugins.js` — not npm packages.

### Client-side script bridging

`components/ScriptHandler.tsx` is the critical bridge between the legacy JS template and Next.js navigation. On every route change (via `usePathname`), it:
- Re-initializes jQuery plugins (carousels, lightbox, accordion, mobile menu)
- Uses two `setTimeout` stages (100ms and 1000ms) to wait for the DOM to settle
- Resets mobile header state to prevent stale CSS class accumulation

ScriptHandler's mobile-header helpers target the legacy `<header>` / `#menu-btn` markup, which no longer exists (the new header is a React component), so they are now no-ops. They are kept because inner-page plugins still rely on the rest of ScriptHandler.

The accordion system uses jQuery's `slideUp`/`slideDown` on elements with the `.accordion-section-title` / `.accordion-section-content` CSS classes. Do not use HTML `<details>` or any other accordion pattern — it will conflict with the existing jQuery handler.

### Data layer

`data/services.ts` and `data/clinics.ts` are the data sources (`data/branches.ts` now just re-exports clinics for old imports).

`clinicsData` lists the 3 clinics (Al Ghubaiba = main, Deira, and DIC = Dubai Internet City). Every clinic offers every care type (`dental`, `gp`, `lab`). A clinic can be marked `openingSoon`. The clinic count is also written out in the dictionaries (hero, clinics intro, footer) and `data/services.ts`. While `address` is empty the site shows "Address coming soon" and hides the directions button. Area names are per language. The clinics page lives at `/branches` (`components/ClinicsPage.tsx`), clinic cards are `components/ClinicCard.tsx`, and a card's "Book" button preselects that clinic in the booking modal via `data-clinic`.

Services with `category: 'medical'` (General Practitioner, Laboratory & Blood Tests) are shown in their own homepage section and megamenu column and are left out of the dental "Treatments" list.

`servicesData` in `services.ts` drives three things simultaneously:
- Service dropdown options in `BookingModal`
- Static route generation for `app/services/[slug]/page.tsx` (via `generateStaticParams`)
- Per-service SEO metadata and page content

**Important:** Adding a service requires updating `data/services.ts`, `data/seo-pages.ts` and `data/treatment-guides.ts` AND manually adding the link to the hardcoded megamenu in `components/Header.tsx`. The megamenu is not auto-generated from `servicesData`.

There are also hardcoded category-level pages at `app/services/{cosmetic-dentistry,general-dentistry,orthodontics,preventive-dentistry,restorative-dentistry,pediatric-dentistry}/page.tsx` — these are separate from the `[slug]` dynamic route.

Gallery images are hardcoded in `app/gallery/GalleryClient.tsx` (a `galleryItems` array), not in a data file.

### Booking / Contact flow

`BookingModal` and `ContactForm` both POST JSON to `/api/contact`. The API route auto-detects whether it is a booking or general inquiry based on the presence of `service`, `date`, or `time` fields, then sends a styled HTML email via Nodemailer.

Required `.env.local` variables:
```
SMTP_HOST=
SMTP_PORT=
SMTP_SECURE=
SMTP_USER=
SMTP_PASS=
CONTACT_EMAIL=
```

### Header behavior

`components/Header.tsx` is a self-contained React header (`.nz-header`, a `div role="banner"`, not a `<header>` tag, so the legacy jQuery header code leaves it alone). It is sticky, has its own mobile drawer, and collapses to the drawer whenever the nav doesn't fit (measured with a ResizeObserver, because label lengths differ a lot between languages). `HeaderWrapper` just renders `Header` for older imports.

The megamenu groups live in `MENU_GROUPS` inside `Header.tsx` (slugs only); names come from `serviceNames` in the dictionaries.

### Languages (i18n)

Five languages: `en`, `ar` (RTL), `hi`, `ml`, `fr`. Dictionaries are in `lib/i18n/{en,ar,hi,ml,fr}.ts`; `en.ts` defines the `Dict` type, so a missing key in any other language is a type error.

- `components/LanguageProvider.tsx` holds the current language (`useI18n()` → `{ lang, dir, t, setLang }`), saves it to localStorage (`noor-lang`), honours `?lang=xx`, and falls back to the browser language.
- An inline boot script in `<head>` sets `<html lang dir>` before first paint and inserts the Bootstrap stylesheet (`bootstrap.rtl.min.css` for Arabic). Don't render the Bootstrap `<link>` from React: React 19 hoists stylesheet links by href and swapping it breaks hydration.
- Translated today: header, footer, homepage (`components/HomeClient.tsx`), booking modal, contact form, chat widget. Other pages get the new look but their body copy is still English; translate them by moving their text into the dictionaries and turning the page into a client component that calls `useI18n()`.
- Fonts are self-hosted in `public/fonts/nz/`. **Nunito Sans** is the site typeface for all Latin text (headings and body). Arabic, Hindi and Malayalam glyphs fall through to Readex Pro, Anek Devanagari and Anek Malayalam (`noor-theme.css` sets the stack per `html[lang]`). Bricolage Grotesque / Instrument Sans files are still in the folder but no longer used.

### Theme

`public/css/noor-theme.css` is loaded last. It defines the design tokens (`--nz-*`), feeds them into the legacy template variables so every old page picks up the new colours and type, and styles all new `.nz-` components. Photo frames (`.nz-arch`, kept as the class name) are plain rectangular cards with the standard `--nz-radius-lg` corners; the earlier arch shape was removed.

### Chat widget

`components/ChatWidget.tsx` talks to the chat through `/api/chat/visitor` with a `ChatLink` (WebSocket-like: `onopen`, `onmessage`, `onclose`, `send`), checking every 2.5 s while the chat is open, 8 s while it's closed and 20 s in a background tab. `lib/chat.ts` uses the page's origin unless `NEXT_PUBLIC_CHAT_URL` is set. The staff console at `/crm` (`components/chat-admin/`) signs in via `/api/admin/login` and stays live through `/api/admin/live`; the admin manages up to `MAX_STAFF` (default 10) staff accounts. Frame types are the same as before (e.g. `message`, `typing`, `booking`, `confirm_booking`); the console also gets an `online` frame listing visitors seen in the last 30 s. Website enquiries (`lib/crm.ts`) post a `contact` event so they appear in the console straight away. The widget only connects once a visitor opens the chat; after that it reconnects on every page load so replies from staff arrive. `openChat()` opens it from anywhere (used by the CTA band and footer buttons).

### Chat form, auto-reply and CRM rules

- **Chat start**: a short form (name, mobile, optional email, branch). If nobody from that branch is online, or nobody replies in `REPLY_WAIT_MS` (2 minutes, with a "please wait" note), the full form (`ChatRequestForm.tsx`, fields in `ChatFields.tsx`) opens. It is sent as a `request` frame and creates a customer.
- **Auto-reply**: the question bank is `server/chat/faq.mjs` (id, keywords, answer in all five languages; first match wins, so specific topics go first). Only state facts that are on the website. `QUICK_IDS` in `bot.mjs` are the tappable questions.
- **Branches**: `role: 'owner'` ("Admin" on screen) sees everything. Other staff see only records whose clinic contains their `branch`, plus what is assigned to them (`seesConv` / `seesContact` in `server/chat/index.mjs`). Records without a branch are for the admin only. `job` (`JOBS` in `components/chat-admin/shared.ts`) is a label and gives no extra access.
- **Staff accounts**: people sign in with their email (the `_id`). New and reset accounts use `password123` and have `mustChange`: the first tour ends with "Change your password", and later sign-ins show a popup until they do. After 6 wrong sign-ins the address waits 15 minutes (a password reset clears it) and the login page says to contact the admin.
- **Console** (`components/chat-admin/`): `ChatConsole.tsx` is the shell, inbox and Staff section; `Dashboard.tsx` is also used for each staff member's dashboard. `CrmGuide.tsx` holds the tour and Help center: update it when a feature changes. `sound.ts` has the five tunes.
- **Website forms**: `/api/contact` saves booking and contact forms as customers (`lib/crm.ts`, `formPending`). They wait at the top of the Inbox. An appointment has `confirmed`; staff accept it (`acceptAppointment`), and `isAccepted` in `shared.ts` decides what counts as confirmed. Times are stored as `HH:MM`.
- **Customer window**: `ContactDrawer` in `CrmView.tsx` is a centred dialog (`.ca-cust`), a bottom sheet on phones.
- **Popups**: `.ca-popups` in `ChatConsole.tsx`, for new messages, forms and what is waiting on opening. Hidden during the tour.
- **Charts**: ECharts through `Chart.tsx`, loaded only in the CRM. **Translation**: `translate.ts` uses Google when `GOOGLE_TRANSLATE_API_KEY` is set, otherwise the browser's own translator.
- **Backup**: export and import of all chats and customers in Settings, admin only. Import never changes existing records.
- **Scroll lock**: `lib/useScrollLock.ts` keeps the page still while the website chat or booking form is open (the template's Lenis scrolling ignores `overflow: hidden`).
- **PWA**: `/crm` only (`public/crm.webmanifest`, `crm-sw.js`). The public site must stay non-installable.

### Booking modal trigger

`BookingModal` listens for three triggers:
1. Navigating to the `#booking` URL hash
2. A `window` custom event `openBookingModal`
3. Clicks on any `<a href="...#booking">` anchor

All booking CTAs across the site use `href="#booking"`.
