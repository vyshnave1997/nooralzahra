'use client';

import { useEffect, useRef, useState } from 'react';
import { clinicsData } from '@/data/clinics';
import { useI18n } from './LanguageProvider';

/** Floating social buttons. WhatsApp opens a short list so visitors can message the clinic they want. */
export default function StickySocials() {
  const { t, lang } = useI18n();
  const [open, setOpen] = useState(false);
  const waRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!waRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div className="sticky-socials">
      <div className="nz-wa" ref={waRef}>
        <button
          ref={buttonRef}
          type="button"
          className="sticky-social-item whatsapp"
          aria-label={t.clinics.whatsapp}
          aria-expanded={open}
          aria-controls="nz-wa-panel"
          onClick={() => setOpen((o) => !o)}
        >
          <i className="fa-brands fa-whatsapp" aria-hidden="true"></i>
        </button>
        <div id="nz-wa-panel" className="nz-wa-panel" hidden={!open}>
          <p className="nz-wa-title">{t.clinics.whatsappPick}</p>
          <ul>
            {clinicsData.map((c) => (
              <li key={c.id}>
                <a href={`https://wa.me/${c.whatsapp}`} target="_blank" rel="noopener noreferrer" onClick={() => setOpen(false)}>
                  <i className="fa-brands fa-whatsapp" aria-hidden="true"></i>
                  <span>
                    <strong>{c.area[lang] || c.area.en || c.name}</strong>
                    <bdi dir="ltr">+{c.whatsapp.replace(/^(971)(\d{2})(\d{3})(\d{4})$/, '$1 $2 $3 $4')}</bdi>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <a
        href="https://www.instagram.com/nooralzahraclinic?igsh=bW45NWgxNmhuOWM2"
        className="sticky-social-item instagram"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Instagram"
      >
        <i className="fa-brands fa-instagram"></i>
      </a>
      <a
        href="https://www.facebook.com/nooralzahramedicalclinic"
        className="sticky-social-item facebook"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Facebook"
      >
        <i className="fa-brands fa-facebook-f"></i>
      </a>
      <a
        href="https://www.tiktok.com/@nooralzahramedical?_r=1&_t=ZS-96BGxDw4Njo"
        className="sticky-social-item tiktok"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="TikTok"
      >
        <i className="fa-brands fa-tiktok"></i>
      </a>
    </div>
  );
}
