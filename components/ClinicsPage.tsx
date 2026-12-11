'use client';

import Link from 'next/link';
import { clinicsData } from '@/data/clinics';
import ClinicCard from './ClinicCard';
import { useI18n } from './LanguageProvider';

export default function ClinicsPage() {
  const { t } = useI18n();
  return (
    <>
      <section className="nz-page-head">
        <div className="nz-container">
          <nav className="nz-crumb" aria-label="Breadcrumb">
            <Link href="/">{t.nav.home}</Link>
            <span aria-hidden="true">/</span>
            <span>{t.clinics.title}</span>
          </nav>
          <h1 className="nz-display nz-display-page">{t.clinics.title}</h1>
          <p className="nz-lead">{t.clinics.intro}</p>
        </div>
      </section>
      <section className="nz-section nz-section-tight">
        <div className="nz-container nz-clinic-list">
          {clinicsData.map((c) => (
            <ClinicCard key={c.id} clinic={c} showMap />
          ))}
        </div>
      </section>
    </>
  );
}
