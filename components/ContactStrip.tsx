'use client';

import { clinicsData } from '@/data/clinics';
import { useI18n } from './LanguageProvider';

const EMAIL = 'care@nooralzahra.com';

/** Small section above the footer on every page: each clinic's contact details and the shared email. */
export default function ContactStrip() {
  const { t, lang } = useI18n();

  return (
    <section className="nz-contacts" aria-labelledby="nz-contacts-title">
      <div className="nz-container">
        <div className="nz-contacts-head">
          <h2 id="nz-contacts-title">{t.nav.contact}</h2>
          <a href={`mailto:${EMAIL}`} className="nz-contacts-mail">
            <i className="fa-solid fa-envelope" aria-hidden="true" />
            <span dir="ltr">{EMAIL}</span>
          </a>
        </div>
        <ul className="nz-contacts-grid">
          {clinicsData.map((c) => (
            <li key={c.id}>
              <h3>{c.area[lang] || c.area.en}</h3>
              <p dir={c.address ? 'ltr' : undefined}>{c.address || t.clinics.addressSoon}</p>
              <div className="nz-contacts-links">
                <a href={`tel:${c.phone.replace(/\s/g, '')}`}>
                  <i className="fa-solid fa-phone" aria-hidden="true" />
                  <span dir="ltr">{c.phone}</span>
                </a>
                <a href={`https://wa.me/${c.whatsapp}`} target="_blank" rel="noopener noreferrer">
                  <i className="fa-brands fa-whatsapp" aria-hidden="true" />
                  <span>{t.clinics.whatsapp}</span>
                </a>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
