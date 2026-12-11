# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev      # Website + live chat + /crm on localhost:3000 (node server.mjs)
npm run dev:site # Website only (plain `next dev`, no chat)
npm run build    # Production build
npm start        # Production server (node server.mjs --prod) — run after build
npm run lint     # Run ESLint
```

There are no tests configured in this project.

## Architecture

This is a **Next.js 16 site** for Noor Alzahra Dental Clinic (Dubai), served by a **custom Node server** (`server.mjs`). That one process runs Next.js and the live chat + CRM backend (`server/chat/`): REST under `/api/admin/*`, health at `/api/chat/health`, and the chat WebSocket at `/ws`; every other request and upgrade goes to Next. Because of the WebSocket it needs a normal Node host (VPS, Render, Railway, etc.), not Vercel. `next.config.ts` no longer uses `output: 'export'`, and redirects `/chat` to `/crm`.

Public pages live in the `app/(site)/` route group (header, footer, widgets). `app/crm/` is the staff console (chat + CRM + staff), rendered without the site chrome. Settings for everything are in `.env.local` (template `.env.example`), loaded by `server.mjs` via `@next/env` before the chat module reads them. MongoDB holds staff accounts, sessions, chats and CRM contacts; `/api/contact` also saves enquiries there (`lib/crm.ts`). Code in `server/` and `server.mjs` is plain ESM JavaScript and is excluded from ESLint.

### Images

**Never use `next/image`** — `next.config.ts` sets `images: { unoptimized: true }` and the entire codebase uses plain `<img>` tags. Keep this pattern.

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

`clinicsData` lists all 4 clinics (Al Ghubaiba = main, Deira, a third clinic, and a new clinic marked `openingSoon`). Every clinic offers every care type (`dental`, `gp`, `lab`). Clinics 3 and 4 are placeholders marked `TODO`: while `address` is empty the site shows "Address coming soon" and hides the directions button. Area names are per language. The clinics page lives at `/branches` (`components/ClinicsPage.tsx`), clinic cards are `components/ClinicCard.tsx`, and a card's "Book" button preselects that clinic in the booking modal via `data-clinic`.

Services with `category: 'medical'` (General Practitioner, Laboratory & Blood Tests) are shown in their own homepage section and megamenu column and are left out of the dental "Treatments" list.

`servicesData` in `services.ts` drives three things simultaneously:
- Service dropdown options in `BookingModal`
- Static route generation for `app/services/[slug]/page.tsx` (via `generateStaticParams`)
- Per-service SEO metadata and page content

**Important:** Adding a service requires updating `data/services.ts` AND manually adding the link to the hardcoded megamenu in `components/Header.tsx`. The megamenu is not auto-generated from `servicesData`.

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

`components/ChatWidget.tsx` connects to the chat in `server/chat/` over the site's own `/ws` WebSocket (`lib/chat.ts` defaults to the page's origin; `NEXT_PUBLIC_CHAT_URL` only overrides that). The staff console at `/crm` (`components/chat-admin/`) signs in via `/api/admin/login`; owners manage up to `MAX_STAFF` staff accounts. It only connects once a visitor opens the chat; after that it reconnects on every page load so replies from staff arrive. `openChat()` opens it from anywhere (used by the hero and CTA buttons).

### Booking modal trigger

`BookingModal` listens for three triggers:
1. Navigating to the `#booking` URL hash
2. A `window` custom event `openBookingModal`
3. Clicks on any `<a href="...#booking">` anchor

All booking CTAs across the site use `href="#booking"`.
