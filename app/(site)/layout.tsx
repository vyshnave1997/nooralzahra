import Script from "next/script";
import Header from "@/components/Header";
import Preloader from "@/components/Preloader";
import Footer from "@/components/Footer";
import ScriptHandler from "@/components/ScriptHandler";
import ImageModal from "@/components/ImageModal";
import StickySocials from "@/components/StickySocials";
import BookingModal from "@/components/BookingModal";
import ChatWidget from "@/components/ChatWidget";
import JsonLd from "@/components/JsonLd";
import { siteLd } from "@/lib/seo";

/** Everything a public page needs around it. The /crm staff console sits outside this group. */
export default function SiteLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      {/* Google Tag Manager: first thing in <body>. Public pages only; never add it to /crm, which shows patient data. */}
      <noscript>
        <iframe
          src="https://www.googletagmanager.com/ns.html?id=GTM-K7V53GLB"
          height="0"
          width="0"
          style={{ display: "none", visibility: "hidden" }}
        />
      </noscript>
      <Script id="gtm" strategy="afterInteractive">{`
(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','GTM-K7V53GLB');
`}</Script>
      <JsonLd data={siteLd()} />
      <ScriptHandler />
      <div id="wrapper">
        <Preloader />
        <Header />
        <main className="no-bottom no-top" id="content">
          <div id="top"></div>
          {children}
        </main>
        <Footer />
      </div>

      <Script src="/js/on3step.js" strategy="lazyOnload" />
      <Script src="/js/swiper.js" strategy="lazyOnload" />
      <Script src="/js/custom-marquee.js" strategy="lazyOnload" />
      <ImageModal />
      <StickySocials />
      <BookingModal />
      <ChatWidget />
    </>
  );
}
