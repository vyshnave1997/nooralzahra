'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import Link from 'next/link';
import { servicesData } from '@/data/services';
import { clinicsData } from '@/data/clinics';
import ClinicCard from './ClinicCard';
import { useI18n } from './LanguageProvider';
import { openChat } from './ChatWidget';

const TEAM: { slug: string; name: string; img: string; role: 'founder' | 'directorBranch' | 'orthodontist' | 'perio' | 'general' | 'gp' | 'directorInternetCity' }[] = [
  { slug: 'dr-deviprabha', name: 'Dr. Deviprabha', img: '/images/DOC/devi.jpeg', role: 'founder' },
  { slug: 'dr-arya-n-s', name: 'Dr. Arya N S', img: '/images/DOC/DR-ARYA-e1777893641789.webp', role: 'directorBranch' },
  { slug: 'dr-aparna-s', name: 'Dr. Aparna S.', img: '/images/DOC/dr-aparna-s.webp', role: 'directorInternetCity' },
  { slug: 'dr-almass-ahamed', name: 'Dr. Almass Ahamed', img: '/images/DOC/dr-almass-ahamed.webp', role: 'gp' },
  { slug: 'dr-beema-thasneem', name: 'Dr. Beema Thasneem', img: '/images/DOC/Dr.-Beema-Thasneem.webp', role: 'general' },
  { slug: 'dr-henna-km', name: 'Dr. Henna KM', img: '/images/DOC/Dr-Henna-KM.webp', role: 'general' },
  { slug: 'dr-ajisa', name: 'Dr. Ajisa', img: '/images/DOC/Dr.Ajisa.webp', role: 'general' },
  { slug: 'dr-venkata-amitha', name: 'Dr. Venkata Amitha', img: '/images/DOC/Dr.Venkata-Amitha.webp', role: 'general' },
  { slug: 'dr-sreelekshmi-s', name: 'Dr. Sreelekshmi S.', img: '/images/DOC/Dr.Sreelekshmi.webp', role: 'general' },
  { slug: 'dr-asifa-naureen-pk', name: 'Dr. Asifa Naureen PK', img: '/images/DOC/Dr-Asifa-naureen-pk', role: 'general' },
];

/** Quick links under the hero buttons. */
const HERO_LINKS = ['hollywood-smile', 'dental-implants', 'orthodontics', 'teeth-whitening', 'general-practitioner', 'laboratory'] as const;

/**
 * Cycles through a few endings for the hero title. Every word sits in the same
 * grid cell, so the box is always as wide as the longest one and nothing jumps.
 * Screen readers and search engines get the first phrase only.
 */
function RotatingWords({ words }: { words: readonly string[] }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (words.length < 2) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = window.setInterval(() => setIndex((i) => (i + 1) % words.length), 2800);
    return () => window.clearInterval(id);
  }, [words]);

  const active = index % words.length;
  return (
    <span className="nz-accent nz-rotator">
      <span className="nz-sr-only">{words[0]}</span>
      {words.map((word, i) => (
        <span key={word} className={i === active ? 'nz-rot-word is-active' : 'nz-rot-word'} aria-hidden="true">
          {word}
        </span>
      ))}
    </span>
  );
}

function Stars() {
  return (
    <span className="nz-stars" aria-hidden="true">
      {[0, 1, 2, 3, 4].map((i) => (
        <svg key={i} width="16" height="16" viewBox="0 0 20 20">
          <path d="M10 1.8l2.5 5.3 5.8.7-4.3 4 1.1 5.7L10 14.7l-5.1 2.8 1.1-5.7-4.3-4 5.8-.7z" fill="currentColor" opacity={i === 4 ? 0.55 : 1} />
        </svg>
      ))}
    </span>
  );
}

/* Each card is sticky a little lower than the one before it, so they pile up
   as you scroll. A card that is being covered shrinks and dims slightly. */
function TeamStack() {
  const { t } = useI18n();
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const list = listRef.current;
    if (!list || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const cards = Array.from(list.querySelectorAll<HTMLElement>('.nz-stack-card'));
    let frame = 0;
    const update = () => {
      frame = 0;
      cards.forEach((card, i) => {
        const next = cards[i + 1];
        if (!next) return;
        const gap = next.getBoundingClientRect().top - card.getBoundingClientRect().top;
        const p = Math.min(1, Math.max(0, 1 - gap / card.offsetHeight));
        card.style.setProperty('--covered', p.toFixed(3));
      });
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <ul className="nz-stack" ref={listRef}>
      {TEAM.map((d, i) => (
        <li key={d.slug} className="nz-stack-item" style={{ '--i': i } as CSSProperties}>
          <article className="nz-stack-card">
            <div className="nz-stack-photo"><img src={d.img} alt="" loading="lazy" /></div>
            <div className="nz-stack-body">
              <span className="nz-stack-num" dir="ltr">{String(i + 1).padStart(2, '0')} / {String(TEAM.length).padStart(2, '0')}</span>
              <span className="nz-stack-role">{t.team.roles[d.role]}</span>
              <h3 className="nz-stack-name" dir="ltr">{d.name}</h3>
              <div className="nz-stack-actions">
                <Link href={`/dentists#${d.slug}`} className="nz-btn nz-btn-primary">{t.team.profile}</Link>
                <a href="#booking" className="nz-btn nz-btn-ghost">{t.nav.book}</a>
              </div>
            </div>
          </article>
        </li>
      ))}
    </ul>
  );
}

export default function HomeClient() {
  const { t } = useI18n();
  const featured = servicesData.filter((s) => s.category !== 'medical').slice(0, 8);

  return (
    <div className="nz-home">
      {/* Hero: full-bleed photo with the copy over a tinted side */}
      <section className="nz-hero nz-hero-full">
        <img className="nz-hero-bg" src="/images/slider/1.jpg" alt="" fetchPriority="high" />
        <div className="nz-hero-shade" aria-hidden="true" />
        <div className="nz-container nz-hero-inner">
          <div className="nz-hero-copy">
            <h1 className="nz-display">
              <span className="nz-eyebrow">{t.hero.eyebrow}</span>
              {t.hero.title} <RotatingWords words={t.hero.titleAccents} />
            </h1>
            <p className="nz-lead">{t.hero.lead}</p>
            <div className="nz-actions">
              <a href="#booking" className="nz-btn nz-btn-light nz-btn-lg">{t.hero.book}</a>
              <button type="button" className="nz-btn nz-btn-outline-light nz-btn-lg" onClick={openChat}>{t.hero.chat}</button>
            </div>
            <p className="nz-rating"><Stars /> {t.hero.rating}</p>
            <nav className="nz-hero-links" aria-label={t.hero.popular}>
              <span className="nz-hero-links-label">{t.hero.popular}</span>
              <ul>
                {HERO_LINKS.map((slug) => (
                  <li key={slug}>
                    <Link href={`/services/${slug}`}>{t.serviceNames[slug]?.title}</Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
          <div className="nz-status" aria-label={t.hero.openToday}>
            <span className="nz-status-dot" aria-hidden="true" />
            <div>
              <strong>{t.hero.openToday}</strong>
              <span className="nz-status-hours">{t.hero.hours}</span>
              <span>{t.hero.near}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Practical info */}
      <section className="nz-info" aria-label={t.info.find}>
        <div className="nz-container nz-info-grid">
          <div>
            <span className="nz-info-k">{t.info.call}</span>
            <a href="tel:+971562968753" dir="ltr">+971 56 296 8753</a>
          </div>
          <div>
            <span className="nz-info-k">{t.info.hours}</span>
            <span>{t.info.hoursValue}</span>
          </div>
          <div>
            <span className="nz-info-k">{t.info.email}</span>
            <a href="mailto:care@nooralzahra.com">care@nooralzahra.com</a>
          </div>
          <div>
            <span className="nz-info-k">{t.info.find}</span>
            <a href="https://maps.google.com/?q=Al+Ghubaiba+Metro+Station+Dubai" target="_blank" rel="noopener noreferrer">{t.info.findValue}</a>
          </div>
        </div>
      </section>

      {/* About */}
      <section className="nz-section">
        <div className="nz-container nz-split">
          <div className="nz-about-media">
            <div className="nz-arch"><img src="/images/misc/p1.webp" alt="" /></div>
            <div className="nz-arch nz-arch-offset"><img src="/images/misc/p2.webp" alt="" /></div>
          </div>
          <div className="nz-measure">
            <h2 className="nz-h2">{t.about.title}</h2>
            <p>{t.about.body}</p>
            <ul className="nz-ticks">
              {t.about.points.map((p) => <li key={p}>{p}</li>)}
            </ul>
            <a href="#booking" className="nz-btn nz-btn-primary">{t.about.cta}</a>
          </div>
        </div>
      </section>

      {/* Services */}
      <section className="nz-section nz-tint">
        <div className="nz-container">
          <div className="nz-section-head">
            <h2 className="nz-h2">{t.services.title}</h2>
            <p>{t.services.intro}</p>
          </div>
          <ul className="nz-bento">
            {featured.map((s) => (
              <li key={s.slug}>
                <Link href={`/services/${s.slug}`} className="nz-bento-card">
                  <span className="nz-bento-media"><img src={s.mainImage} alt="" loading="lazy" /></span>
                  <span className="nz-bento-text">
                    <span className="nz-bento-title">{t.serviceNames[s.slug]?.title ?? s.title}</span>
                    <span className="nz-bento-short">{t.serviceNames[s.slug]?.short ?? s.shortDescription}</span>
                  </span>
                  <span className="nz-bento-go" aria-hidden="true">→</span>
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/services" className="nz-btn nz-btn-ghost">{t.services.viewAll}</Link>
        </div>
      </section>

      {/* Why us */}
      <section className="nz-section">
        <div className="nz-container nz-why">
          <div>
            <h2 className="nz-h2">{t.why.title}</h2>
            <div className="nz-arch nz-arch-small"><img src="/images/misc/p3.webp" alt="" loading="lazy" /></div>
          </div>
          <dl className="nz-why-grid">
            {t.why.items.map((it) => (
              <div key={it.title}>
                <dt>{it.title}</dt>
                <dd>{it.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Process: a real sequence, so it is numbered */}
      <section className="nz-section nz-tint">
        <div className="nz-container">
          <div className="nz-section-head">
            <h2 className="nz-h2">{t.process.title}</h2>
            <p>{t.process.intro}</p>
          </div>
          <ol className="nz-steps">
            {t.process.steps.map((s) => (
              <li key={s.title}>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
          <blockquote className="nz-quote">{t.process.quote}</blockquote>
        </div>
      </section>

      {/* Team: cards pin and stack as you scroll */}
      <section className="nz-section">
        <div className="nz-container nz-team-stack">
          <div className="nz-team-intro">
            <h2 className="nz-h2">{t.team.title}</h2>
            <p>{t.team.intro}</p>
            <Link href="/dentists" className="nz-btn nz-btn-ghost">{t.team.viewAll}</Link>
          </div>
          <TeamStack />
        </div>
      </section>

      {/* Doctor and laboratory, available at every clinic */}
      <section className="nz-section nz-ink">
        <div className="nz-container">
          <div className="nz-section-head">
            <h2 className="nz-h2">{t.medical.title}</h2>
            <p>{t.medical.intro}</p>
          </div>
          <div className="nz-medical">
            <Link href="/services/general-practitioner" className="nz-medical-item">
              <span className="nz-medical-icon" aria-hidden="true">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M6 3v6a4 4 0 0 0 8 0V3" /><path d="M10 13v2a5 5 0 0 0 10 0v-1" /><circle cx="20" cy="12" r="2" /></svg>
              </span>
              <span className="nz-medical-title">{t.care.gp}</span>
              <span className="nz-medical-text">{t.medical.gpText}</span>
              <span className="nz-medical-more">{t.medical.more}</span>
            </Link>
            <Link href="/services/laboratory" className="nz-medical-item">
              <span className="nz-medical-icon" aria-hidden="true">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M9 3h6M10 3v6.5L5 19a1.5 1.5 0 0 0 1.3 2h11.4A1.5 1.5 0 0 0 19 19l-5-9.5V3" /><path d="M7.5 15h9" /></svg>
              </span>
              <span className="nz-medical-title">{t.care.lab}</span>
              <span className="nz-medical-text">{t.medical.labText}</span>
              <span className="nz-medical-more">{t.medical.more}</span>
            </Link>
          </div>
          <div className="nz-medical-foot">
            <p>{t.medical.newLab}</p>
            <a href="#booking" className="nz-btn nz-btn-light">{t.medical.book}</a>
          </div>
        </div>
      </section>

      {/* Clinics */}
      <section className="nz-section">
        <div className="nz-container">
          <div className="nz-section-head nz-section-head-row">
            <div>
              <h2 className="nz-h2">{t.clinics.title}</h2>
              <p>{t.clinics.intro}</p>
            </div>
            <Link href="/branches" className="nz-btn nz-btn-ghost">{t.clinics.viewAll}</Link>
          </div>
          <div className="nz-clinic-grid">
            {clinicsData.map((c) => <ClinicCard key={c.id} clinic={c} />)}
          </div>
        </div>
      </section>

      {/* FAQ: keeps the legacy jQuery accordion classes */}
      <section className="nz-section">
        <div className="nz-container nz-faq">
          <h2 className="nz-h2">{t.faq.title}</h2>
          <div className="accordion s2 nz-accordion">
            <div className="accordion-section">
              {t.faq.items.map((f, i) => (
                <div key={i}>
                  <div className="accordion-section-title" data-tab={`#accordion-a${i + 1}`} role="button" tabIndex={0}>
                    {f.q}
                  </div>
                  <div className="accordion-section-content" id={`accordion-a${i + 1}`}>{f.a}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="nz-section nz-tint">
        <div className="nz-container">
          <div className="nz-section-head">
            <h2 className="nz-h2">{t.testimonials.title}</h2>
          </div>
          <div className="nz-testimonials">
            {t.testimonials.items.map((q, i) => (
              <figure key={q.name}>
                <blockquote>{q.text}</blockquote>
                <figcaption>
                  <img src={`/images/testimonial/${i + 1}.webp`} alt="" width={40} height={40} loading="lazy" />
                  <span dir="ltr">{q.name}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* Closing call to action */}
      <section className="nz-cta">
        <div className="nz-container nz-cta-row">
          <div>
            <h2 className="nz-h2">{t.cta.title}</h2>
            <p>{t.cta.body}</p>
          </div>
          <div className="nz-actions">
            <a href="#booking" className="nz-btn nz-btn-light nz-btn-lg">{t.cta.book}</a>
            <button type="button" className="nz-btn nz-btn-outline-light nz-btn-lg" onClick={openChat}>{t.cta.chat}</button>
          </div>
        </div>
      </section>
    </div>
  );
}
