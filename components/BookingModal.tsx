'use client';

import { useEffect, useState, useRef } from 'react';
import { servicesData } from '@/data/services';
import { clinicsData } from '@/data/clinics';
import { useI18n } from './LanguageProvider';

type SubmitStatus = 'idle' | 'sending' | 'success' | 'error';

export default function BookingModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);
  const scrollYRef = useRef(0);
  const [status, setStatus] = useState<SubmitStatus>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const formRef = useRef<HTMLFormElement>(null);
  const [today, setToday] = useState('');
  const { t, lang } = useI18n();
  const [clinic, setClinic] = useState('');

  useEffect(() => {
    setIsMounted(true);
    setToday(new Date().toISOString().split('T')[0]);

    const handleOpen = () => {
      document.documentElement.style.overflow = 'hidden';
      document.body.style.overflow = 'hidden';
      setIsOpen(true);
    };

    const handleHashChange = () => {
      if (window.location.hash === '#booking') {
        handleOpen();
      }
    };

    handleHashChange();
    window.addEventListener('hashchange', handleHashChange);
    window.addEventListener('openBookingModal', handleOpen);

    const handleAnchorClick = (e: MouseEvent) => {
      const target = (e.target as HTMLElement).closest('a[href$="#booking"]');
      if (target) {
        e.preventDefault();
        // "Book" buttons on a clinic card preselect that clinic.
        const pre = target.getAttribute('data-clinic');
        if (pre) setClinic(pre);
        handleOpen();
      }
    };
    document.addEventListener('click', handleAnchorClick);

    return () => {
      window.removeEventListener('hashchange', handleHashChange);
      window.removeEventListener('openBookingModal', handleOpen);
      document.removeEventListener('click', handleAnchorClick);
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
    };
  }, []);

  const close = () => {
    if (window.location.hash === '#booking') {
      window.history.pushState(null, '', window.location.pathname + window.location.search);
    }
    setIsOpen(false);
    document.documentElement.style.overflow = '';
    document.body.style.overflow = '';
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatus('sending');
    setErrorMessage('');

    if (!formRef.current) {
      setStatus('error');
      setErrorMessage(t.booking.error);
      return;
    }

    const formData = new FormData(formRef.current);
    const data = {
      name: formData.get('name'),
      email: formData.get('email'),
      phone: formData.get('phone'),
      service: formData.get('service'),
      clinic: (() => {
        const c = clinicsData.find((x) => x.id === formData.get('clinic'));
        return c ? `${c.name}${c.area.en ? ` (${c.area.en})` : ` [${c.id}]`}` : 'Any clinic';
      })(),
      date: formData.get('date'),
      time: formData.get('time'),
      message: formData.get('message'),
    };

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (response.ok) {
        setStatus('success');
        formRef.current.reset();
      } else {
        const errorData = await response.json();
        console.error('Server error:', errorData);
        setStatus('error');
        setErrorMessage(t.booking.error);
      }
    } catch (error) {
      console.error('Fetch error:', error);
      setStatus('error');
      setErrorMessage(t.booking.error);
    }
  };

  const handleReset = () => {
    setStatus('idle');
    setErrorMessage('');
  };

  const minSwipeDistance = 50;

  const onTouchStart = (e: React.TouchEvent) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const onTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const onTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    const distance = touchStart - touchEnd;
    const isRightSwipe = distance < -minSwipeDistance;
    if (isRightSwipe) {
      close();
    }
  };

  if (!isMounted) return null;

  return (
    <>
      {/* Overlay */}
      <div
        className={`booking-modal-overlay ${isOpen ? 'open' : ''}`}
        onClick={close}
      />

      {/* Modal */}
      <div 
        className={`booking-modal-popup ${isOpen ? 'open' : ''}`}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
      >
        <button className="booking-popup-close" onClick={close} aria-label={t.booking.close}>
          <i className="icofont-close"></i>
        </button>

        <div className="booking-popup-inner">
          {/* Header */}
          <div className="booking-popup-header">
            <div className="booking-popup-header-icon">
              <i className="fa fa-calendar-check"></i>
            </div>
            <h3>{t.booking.title}</h3>
            <p>{t.booking.subtitle}</p>
          </div>

          {status === 'success' ? (
            <div className="booking-popup-success">
              <div className="booking-success-icon">
                <i className="icofont-check-circled"></i>
              </div>
              <h4>{t.booking.successTitle}</h4>
              <p>{t.booking.successBody}</p>
              <button type="button" className="btn-main fx-slide" onClick={handleReset}>
                <span>{t.booking.again}</span>
              </button>
            </div>
          ) : (
            <form ref={formRef} name="bookingModalForm" id="booking_modal_form" onSubmit={handleSubmit}>
              {/* Clinic */}
              <div className="booking-form-section">
                <label className="booking-form-label">
                  <i className="icofont-hospital me-2"></i>{t.booking.clinic}
                </label>
                <div className="booking-select-wrapper">
                  <select name="clinic" className="booking-form-control" value={clinic} onChange={(e) => setClinic(e.target.value)}>
                    <option value="">{t.booking.anyClinic}</option>
                    {clinicsData.map((c) => {
                      const area = c.area[lang] || c.area.en || (c.openingSoon ? t.clinics.newClinic : t.clinics.thirdClinic);
                      const label = c.openingSoon ? `${area} (${t.clinics.openingSoon})` : area;
                      return <option key={c.id} value={c.id}>{label}</option>;
                    })}
                  </select>
                  <i className="icofont-simple-down booking-select-icon pointer-events-none"></i>
                </div>
              </div>

              {/* Service Selection */}
              <div className="booking-form-section">
                <label className="booking-form-label">
                  <i className="icofont-tooth me-2"></i>{t.booking.service}
                </label>
                <div className="booking-select-wrapper">
                  <select name="service" className="booking-form-control" defaultValue="" required>
                    <option disabled value="">{t.booking.chooseService}</option>
                    <optgroup label={t.booking.medicalGroup}>
                      {servicesData.filter((sv) => sv.category === 'medical').map((service) => (
                        <option key={service.id} value={service.title}>{t.serviceNames[service.slug]?.title ?? service.title}</option>
                      ))}
                    </optgroup>
                    <optgroup label={t.booking.dentalGroup}>
                      {servicesData.filter((sv) => sv.category !== 'medical').map((service) => (
                        <option key={service.id} value={service.title}>{t.serviceNames[service.slug]?.title ?? service.title}</option>
                      ))}
                    </optgroup>
                  </select>
                  <i className="icofont-simple-down booking-select-icon pointer-events-none"></i>
                </div>
              </div>

              {/* Date & Time */}
              <div className="booking-form-row">
                <div className="booking-form-section booking-form-half">
                  <label className="booking-form-label">
                    <i className="icofont-calendar me-2"></i>{t.booking.date}
                  </label>
                  <input type="date" name="date" className="booking-form-control" min={today} required style={{ cursor: 'pointer' }} />
                </div>
                <div className="booking-form-section booking-form-half">
                  <label className="booking-form-label">
                    <i className="icofont-clock-time me-2"></i>{t.booking.time}
                  </label>
                  <div className="booking-select-wrapper">
                    <select name="time" className="booking-form-control" defaultValue="" required>
                      <option disabled value="">{t.booking.chooseTime}</option>
                      <option value="10:00 AM">10:00 AM</option>
                      <option value="11:00 AM">11:00 AM</option>
                      <option value="12:00 PM">12:00 PM</option>
                      <option value="01:00 PM">01:00 PM</option>
                      <option value="02:00 PM">02:00 PM</option>
                      <option value="03:00 PM">03:00 PM</option>
                      <option value="04:00 PM">04:00 PM</option>
                      <option value="05:00 PM">05:00 PM</option>
                      <option value="06:00 PM">06:00 PM</option>
                      <option value="07:00 PM">07:00 PM</option>
                      <option value="08:00 PM">08:00 PM</option>
                      <option value="09:00 PM">09:00 PM</option>
                      <option value="10:00 PM">10:00 PM</option>
                    </select>
                    <i className="icofont-simple-down booking-select-icon pointer-events-none"></i>
                  </div>
                </div>
              </div>

              {/* Divider */}
              <div className="booking-form-divider">
                <span>{t.booking.contact}</span>
              </div>

              {/* Name */}
              <div className="booking-form-section">
                <label className="booking-form-label">
                  <i className="icofont-user me-2"></i>{t.booking.name}
                </label>
                <input type="text" name="name" placeholder={t.booking.namePh} className="booking-form-control" required />
              </div>

              {/* Email & Phone */}
              <div className="booking-form-row">
                <div className="booking-form-section booking-form-half">
                  <label className="booking-form-label">
                    <i className="icofont-email me-2"></i>{t.booking.email}
                  </label>
                  <input type="email" name="email" placeholder="your@email.com" className="booking-form-control" required />
                </div>
                <div className="booking-form-section booking-form-half">
                  <label className="booking-form-label">
                    <i className="icofont-phone me-2"></i>{t.booking.phone}
                  </label>
                  <input type="tel" name="phone" placeholder="+971 XX XXX XXXX" dir="ltr" className="booking-form-control" defaultValue="+971 " required />
                </div>
              </div>

              {/* Message */}
              <div className="booking-form-section">
                <label className="booking-form-label">
                  <i className="icofont-speech-comments me-2"></i>{t.booking.notes} <span className="booking-optional">{t.booking.optional}</span>
                </label>
                <textarea name="message" placeholder={t.booking.notesPh} className="booking-form-control booking-textarea" rows={3}></textarea>
              </div>

              {/* Submit */}
              <button
                type="submit"
                className="booking-submit-btn"
                disabled={status === 'sending'}
              >
                {status === 'sending' ? (
                  <>
                    <span className="booking-spinner"></span>
                    {t.booking.sending}
                  </>
                ) : (
                  <>
                    <i className="icofont-paper-plane me-2"></i>
                    {t.booking.submit}
                  </>
                )}
              </button>

              {status === 'error' && (
                <div className="booking-error-msg">
                  <i className="icofont-warning me-2"></i>
                  {errorMessage}
                </div>
              )}

              {/* Contact Info */}
              <div className="booking-contact-strip">
                <span dir="ltr"><i className="icofont-phone me-1"></i> +971 56 296 8753</span>
                <span><i className="icofont-email me-1"></i> care@nooralzahra.com</span>
              </div>
            </form>
          )}
        </div>
      </div>
    </>
  );
}
