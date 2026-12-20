import type { Metadata, Viewport } from "next";
import Script from "next/script";
import "./globals.css";
import { DEFAULT_DESCRIPTION, OG_IMAGE, SITE_KEYWORDS, SITE_NAME, SITE_URL } from "@/lib/seo";
import LanguageProvider, { languageBootScript } from "@/components/LanguageProvider";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Noor Alzahra Dental Clinic Dubai | Dentist & GP in Deira, Al Fahidi & Dubai Internet City',
    template: '%s | Noor Alzahra Dental Clinic Dubai',
  },
  description: DEFAULT_DESCRIPTION,
  keywords: SITE_KEYWORDS,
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
        <link href="/css/style.css?v=2" rel="stylesheet" type="text/css" />
        <link id="colors" href="/css/colors/scheme-01.css" rel="stylesheet" type="text/css" />
        <link href="/fonts/nz/fonts.css?v=2" rel="stylesheet" type="text/css" />
        <link href="/css/noor-theme.css?v=28" rel="stylesheet" type="text/css" />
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
