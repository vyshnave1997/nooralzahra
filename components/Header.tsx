'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent } from 'react';
import LanguageSwitcher, { LanguageChips } from './LanguageSwitcher';
import { useI18n } from './LanguageProvider';

// Megamenu groups. Adding a service: update data/services.ts, add its slug here,
// and add its name to serviceNames in every lib/i18n/*.ts file.
const MENU_GROUPS = [
  { key: 'groupGeneral', slugs: ['scaling-polishing', 'tooth-filling', 'tooth-extraction', 'wisdom-tooth-removal'] },
  { key: 'groupRestorative', slugs: ['dental-implants', 'crowns-bridges', 'dentures', 'root-canal-treatment'] },
  { key: 'groupCosmetic', slugs: ['hollywood-smile', 'teeth-whitening', 'orthodontics', 'pediatric-dentistry'] },
  { key: 'groupMedical', slugs: ['general-practitioner', 'laboratory'] },
] as const;

export default function Header() {
  const { t, lang } = useI18n();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [compact, setCompact] = useState(false);
  // Hides the megamenu right after a link in it is clicked, until the pointer leaves it.
  const [megaClosed, setMegaClosed] = useState(false);
  const rowRef = useRef<HTMLDivElement>(null);

  // Collapse to the drawer whenever the full nav doesn't fit. Labels differ a lot
  // in length between languages, so this is measured instead of using a fixed breakpoint.
  useLayoutEffect(() => {
    const row = rowRef.current;
    if (!row) return;
    const measure = () => {
      const header = row.parentElement!;
      header.classList.remove('is-compact');
      const fits = row.scrollWidth <= row.clientWidth + 1;
      header.classList.toggle('is-compact', !fits);
      setCompact(!fits);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(row);
    document.fonts?.ready.then(measure);
    return () => ro.disconnect();
  }, [lang]);

  useEffect(() => setOpen(false), [pathname]);

  // A click on any link in the megamenu closes it (hover and focus would otherwise keep it open).
  const closeMega = (e: MouseEvent) => {
    if (!(e.target as HTMLElement).closest('a')) return;
    setMegaClosed(true);
    (document.activeElement as HTMLElement | null)?.blur();
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.classList.toggle('nz-no-scroll', open);
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  const links = [
    { href: '/about', label: t.nav.about },
    { href: '/dentists', label: t.nav.team },
    { href: '/branches', label: t.nav.clinics },
    { href: '/gallery', label: t.nav.gallery },
    { href: '/contact', label: t.nav.contact },
  ];
  const isActive = (href: string) => (href === '/' ? pathname === '/' : pathname.startsWith(href));

  return (
    <div className={`nz-header${scrolled ? ' is-scrolled' : ''}${compact ? ' is-compact' : ''}${open ? ' is-open' : ''}`} role="banner">
      <div className="nz-container nz-header-row" ref={rowRef}>
        <Link href="/" className="nz-logo" aria-label="Noor Alzahra Clinic">
          <img src="/images/logo/Noor-AlZahra.webp" alt="Noor Alzahra Clinic" width={160} height={60} />
        </Link>

        <nav className="nz-nav" aria-label="Main">
          <ul>
            <li>
              <Link href="/" className={isActive('/') ? 'is-active' : ''}>{t.nav.home}</Link>
            </li>
            <li className={`nz-has-mega${megaClosed ? ' is-closed' : ''}`} onMouseLeave={() => setMegaClosed(false)}>
              <Link href="/services" className={isActive('/services') ? 'is-active' : ''} aria-haspopup="true">
                {t.nav.services}
                <svg width="10" height="10" viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.8" /></svg>
              </Link>
              <div className="nz-mega" onClick={closeMega}>
                <div className="nz-container nz-mega-inner">
                  <div className="nz-mega-feature">
                    <img src="/images/services/Hollywood-Smile-Noor-Alzahra-1.webp" alt="" loading="lazy" />
                    <div className="nz-mega-feature-text">
                      <p className="nz-mega-feature-title">{t.nav.services}</p>
                      <p>{t.services.intro}</p>
                      <div className="nz-mega-feature-actions">
                        <Link href="/services" className="nz-btn nz-btn-light">{t.nav.allServices}</Link>
                        <a href="#booking" className="nz-btn nz-btn-outline-light">{t.nav.book}</a>
                      </div>
                    </div>
                  </div>
                  <div className="nz-mega-grid">
                    {MENU_GROUPS.map((g) => (
                      <div key={g.key} className={g.key === 'groupMedical' ? 'is-medical' : undefined}>
                        <p className="nz-mega-title">{t.nav[g.key]}</p>
                        <ul>
                          {g.slugs.map((slug) => (
                            <li key={slug}>
                              <Link href={`/services/${slug}`}>{t.serviceNames[slug]?.title}</Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </li>
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className={isActive(l.href) ? 'is-active' : ''}>{l.label}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="nz-header-actions">
          <LanguageSwitcher />
          <a href="#booking" className="nz-btn nz-btn-primary nz-header-book">{t.nav.book}</a>
          <button
            type="button"
            className="nz-burger"
            aria-label={open ? t.nav.close : t.nav.menu}
            aria-expanded={open}
            aria-controls="nz-drawer"
            onClick={() => setOpen((o) => !o)}
          >
            <span /><span />
          </button>
        </div>
      </div>

      <div id="nz-drawer" className={`nz-drawer${open ? ' is-open' : ''}`} hidden={!open}>
        <nav aria-label="Mobile">
          <ul className="nz-drawer-links">
            <li><Link href="/">{t.nav.home}</Link></li>
            <li><Link href="/services">{t.nav.services}</Link></li>
            {links.map((l) => (
              <li key={l.href}><Link href={l.href}>{l.label}</Link></li>
            ))}
          </ul>
        </nav>
        <LanguageChips label={t.nav.language} />
        <a href="#booking" className="nz-btn nz-btn-primary nz-btn-block" onClick={() => setOpen(false)}>{t.nav.book}</a>
      </div>
    </div>
  );
}
