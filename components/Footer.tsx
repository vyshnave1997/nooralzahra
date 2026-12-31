'use client';

import Link from 'next/link';
import { openChat } from './ChatWidget';
import ContactStrip from './ContactStrip';
import { useI18n } from './LanguageProvider';

const FOOTER_SERVICES = ['general-practitioner', 'laboratory', 'dental-implants', 'orthodontics', 'pediatric-dentistry', 'hollywood-smile', 'teeth-whitening'];

export default function Footer() {
  const { t } = useI18n();
  const year = new Date().getFullYear();

  return (
    <>
    <ContactStrip />
    <footer className="nz-footer">
      <div className="nz-container nz-footer-grid">
        <div className="nz-footer-brand">
          <img src="/images/logo/Noor-AlZahra.webp" alt="Noor Alzahra Clinic" width={150} height={56} />
          <p>{t.footer.tagline}</p>
          <div className="nz-social">
            <a href="https://www.instagram.com/nooralzahraclinic?igsh=bW45NWgxNmhuOWM2" target="_blank" rel="noopener noreferrer" aria-label="Instagram"><i className="fa-brands fa-instagram" /></a>
            <a href="https://www.facebook.com/nooralzahramedicalclinic" target="_blank" rel="noopener noreferrer" aria-label="Facebook"><i className="fa-brands fa-facebook-f" /></a>
            <a href="https://www.tiktok.com/@nooralzahramedical?_r=1&_t=ZS-96BGxDw4Njo" target="_blank" rel="noopener noreferrer" aria-label="TikTok"><i className="fa-brands fa-tiktok" /></a>
            <a href="https://wa.me/971562968753" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp"><i className="fa-brands fa-whatsapp" /></a>
          </div>
        </div>

        <div>
          <h2 className="nz-footer-title">{t.footer.company}</h2>
          <ul className="nz-footer-links">
            <li><Link href="/">{t.nav.home}</Link></li>
            <li><Link href="/services">{t.nav.services}</Link></li>
            <li><Link href="/about">{t.nav.about}</Link></li>
            <li><Link href="/dentists">{t.nav.team}</Link></li>
            <li><Link href="/branches">{t.nav.clinics}</Link></li>
            <li><Link href="/gallery">{t.nav.gallery}</Link></li>
            <li><Link href="/faq">{t.footer.faq}</Link></li>
            <li><Link href="/blog">{t.footer.blog}</Link></li>
            <li><Link href="/contact">{t.nav.contact}</Link></li>
          </ul>
        </div>

        <div>
          <h2 className="nz-footer-title">{t.footer.services}</h2>
          <ul className="nz-footer-links">
            {FOOTER_SERVICES.map((s) => (
              <li key={s}><Link href={`/services/${s}`}>{t.serviceNames[s]?.title}</Link></li>
            ))}
          </ul>
        </div>

        <div className="nz-footer-contact">
          <h2 className="nz-footer-title">{t.footer.visit}</h2>
          <p>{t.footer.hours}</p>
          <p><Link href="/branches" className="nz-footer-more">{t.footer.allClinics}</Link></p>
          <button type="button" className="nz-btn nz-btn-primary" onClick={openChat}>{t.hero.chat}</button>
        </div>
      </div>
      <div className="nz-container nz-subfooter">
        © {year} {t.footer.rights}
      </div>
    </footer>
    </>
  );
}
