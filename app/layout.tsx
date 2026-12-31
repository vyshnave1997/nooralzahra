import type { Metadata, Viewport } from "next";
import Script from "next/script";
import "./globals.css";
import { DEFAULT_DESCRIPTION, OG_IMAGE, SITE_NAME, SITE_URL } from "@/lib/seo";
import LanguageProvider, { languageBootScript } from "@/components/LanguageProvider";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Noor Alzahra Dental Clinic Dubai',
    template: '%s | Noor Alzahra',
  },
  description: DEFAULT_DESCRIPTION,
  applicationName: SITE_NAME,
  authors: [{ name: SITE_NAME, url: SITE_URL }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  category: 'health',
  // Local search: the clinics are in Dubai (emirate code AE-DU).
  other: { 'geo.region': 'AE-DU', 'geo.placename': 'Dubai', 'geo.country': 'AE' },
  formatDetection: { telephone: true, email: true, address: true },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 },
  },
  openGraph: {
    type: 'website',
    siteName: SITE_NAME,
    locale: 'en_AE',
    images: [{ url: OG_IMAGE, alt: SITE_NAME }],
  },
  twitter: { card: 'summary_large_image', images: [OG_IMAGE] },
  icons: {
    icon: "/images/favicon/favicon.ico",
    shortcut: "/images/favicon/favicon.ico",
    apple: "/images/favicon/favicon.ico",
  },
  // Search console ownership checks: set these env vars to the codes Google / Bing / Yandex give you.
  verification: {
    ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION ? { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION } : {}),
    ...(process.env.NEXT_PUBLIC_YANDEX_VERIFICATION ? { yandex: process.env.NEXT_PUBLIC_YANDEX_VERIFICATION } : {}),
    ...(process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION ? { other: { 'msvalidate.01': process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION } } : {}),
  },
};

const ICON_CSS = [
  '/fonts/fontawesome4/css/font-awesome.css',
  '/fonts/fontawesome6/css/fontawesome.css',
  '/fonts/fontawesome6/css/brands.css',
  '/fonts/fontawesome6/css/solid.css',
  '/fonts/icofont/icofont.min.css',
];
const iconFontScript = `(function(){var s=document.currentScript;${JSON.stringify(ICON_CSS)}.forEach(function(h){var l=document.createElement('link');l.rel='stylesheet';l.href=h;s.parentNode.insertBefore(l,s);});})();`;

export const viewport: Viewport = {
  themeColor: "#0F3A40",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" dir="ltr" suppressHydrationWarning>
      <head>
        {/* Bootstrap (LTR or RTL build) is inserted by the boot script so React never manages it. */}
        <script dangerouslySetInnerHTML={{ __html: languageBootScript }} />
        <noscript><link href="/css/bootstrap.min.css" rel="stylesheet" type="text/css" /></noscript>
        <link href="/css/plugins.css" rel="stylesheet" type="text/css" />
        <link href="/css/swiper.css" rel="stylesheet" type="text/css" />
        {/* Icon fonts load without holding up the first paint; they used to be @imports in style.css, which blocked it.
            They are inserted here, before style.css, so the cascade order stays the same. */}
        <script dangerouslySetInnerHTML={{ __html: iconFontScript }} />
        <noscript>{ICON_CSS.map((href) => <link key={href} href={href} rel="stylesheet" type="text/css" />)}</noscript>
        <link href="/css/style.css?v=3" rel="stylesheet" type="text/css" />
        <link id="colors" href="/css/colors/scheme-01.css" rel="stylesheet" type="text/css" />
        <link href="/fonts/nz/fonts.css?v=2" rel="stylesheet" type="text/css" />
        <link href="/css/noor-theme.css?v=33" rel="stylesheet" type="text/css" />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              if (typeof window !== 'undefined') {
                // Defensive check to prevent serialization errors with cross-origin iframes
                // which often manifest as "Failed to read a named property 'toJSON' from 'Window'"
                if (!window.toJSON) {
                  window.toJSON = function() { return {}; };
                }
              }
            `,
          }}
        />
      </head>
      <body>
        <LanguageProvider>
          {/* Site chrome (header, footer, widgets) lives in app/(site)/layout.tsx;
              the staff chat console at /crm renders without it. */}
          {children}
          <Script src="/js/plugins.js" strategy="beforeInteractive" />
        </LanguageProvider>
      </body>
    </html>
  );
}
