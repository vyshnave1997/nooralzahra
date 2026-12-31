'use client';

import Link from 'next/link';
import type { Clinic } from '@/data/clinics';
import { useI18n } from './LanguageProvider';

const CARE_LINK = { dental: '/services', gp: '/services/general-practitioner', lab: '/services/laboratory' } as const;

/** One clinic: area, address (or "coming soon"), care offered, and contact actions. */
export default function ClinicCard({ clinic, showMap = false }: { clinic: Clinic; showMap?: boolean }) {
  const { t, lang } = useI18n();
  const area = clinic.area[lang] || clinic.area.en;
  const fallbackTitle = clinic.openingSoon ? t.clinics.newClinic : t.clinics.thirdClinic;
  const title = area || fallbackTitle;

  return (
    <article id={clinic.id} className={`nz-clinic${clinic.openingSoon ? ' is-soon' : ''}`} aria-labelledby={`clinic-${clinic.id}`}>
      <div className="nz-clinic-photo nz-arch">
        <img src={clinic.image} alt={clinic.name} loading="lazy" />
      </div>
      <div className="nz-clinic-body">
        <div className="nz-clinic-tags">
          {clinic.isMain && <span className="nz-tag">{t.clinics.main}</span>}
          {clinic.openingSoon && <span className="nz-tag nz-tag-soon">{t.clinics.openingSoon}</span>}
          {clinic.openingSoon && <span className="nz-tag nz-tag-lab">{t.clinics.labNote}</span>}
        </div>
        <h3 id={`clinic-${clinic.id}`} className="nz-clinic-title">{clinic.page ? <Link href={`/branches/${clinic.id}`}>{title}</Link> : title}</h3>
        <p className="nz-clinic-brand" dir="ltr">{clinic.name}</p>
        <p className="nz-clinic-address" dir={clinic.address ? 'ltr' : undefined}>
          {clinic.address || t.clinics.addressSoon}
        </p>
        <p className="nz-clinic-hours">{t.clinics.hours}</p>
        <p className="nz-clinic-phone"><a href={`tel:${clinic.phone.replace(/\s/g, '')}`} dir="ltr">{clinic.phone}</a></p>

        <p className="nz-clinic-k">{t.clinics.available}</p>
        <ul className="nz-care">
          {clinic.care.map((c) => (
            <li key={c}>
              <Link href={CARE_LINK[c]} className={`nz-care-item is-${c}`}>{t.care[c]}</Link>
            </li>
          ))}
        </ul>

        <div className="nz-clinic-actions">
          {clinic.mapUrl && (
            <a href={clinic.mapUrl} target="_blank" rel="noopener noreferrer" className="nz-btn nz-btn-ghost">{t.clinics.directions}</a>
          )}
          <a href={`tel:${clinic.phone.replace(/\s/g, '')}`} className="nz-btn nz-btn-ghost">{t.clinics.call}</a>
          <a href={`https://wa.me/${clinic.whatsapp}`} target="_blank" rel="noopener noreferrer" className="nz-btn nz-btn-ghost">{t.clinics.whatsapp}</a>
          <a href="#booking" data-clinic={clinic.id} className="nz-btn nz-btn-primary">{t.nav.book}</a>
        </div>

        {showMap && clinic.mapEmbedUrl && (
          <iframe className="nz-clinic-map" src={clinic.mapEmbedUrl} loading="lazy" title={`${clinic.name} map`} referrerPolicy="no-referrer-when-downgrade" />
        )}
      </div>
    </article>
  );
}
