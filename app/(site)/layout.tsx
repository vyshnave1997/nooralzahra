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
import { organizationLd, websiteLd } from "@/lib/seo";

/** Everything a public page needs around it. The /crm staff console sits outside this group. */
export default function SiteLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <JsonLd data={[organizationLd(), websiteLd()]} />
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
