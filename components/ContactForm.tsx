'use client';

import { useState, useRef } from 'react';
import { clinicsData } from '@/data/clinics';
import { useI18n } from './LanguageProvider';

export default function ContactForm() {
  const form = useRef<HTMLFormElement>(null);
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const { t, lang } = useI18n();

  const sendEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('sending');

    if (!form.current) return;

    const formData = new FormData(form.current);
    const data = {
      name: formData.get('name'),
      email: formData.get('email'),
      phone: formData.get('phone'),
      message: formData.get('message'),
      clinic: clinicsData.find((c) => c.id === formData.get('clinic'))?.area.en || '',
      form: 'contact',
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
        form.current.reset();
      } else {
        const errorData = await response.json();
        console.error('Server error:', errorData);
        setStatus('error');
        setErrorMessage(t.contactForm.error);
      }
    } catch (error) {
      console.error('Fetch error:', error);
      setStatus('error');
      setErrorMessage(t.contactForm.error);
    }
  };

  return (
    <div className="p-40 bg-color-op-1 rounded-1">
      <h3>{t.contactForm.title}</h3>
      <form ref={form} onSubmit={sendEmail} name="contactForm" id="contact_form" className="form-border">
        <div className="mb-4">
          <input type="text" name="name" id="name" className="form-control" placeholder={t.contactForm.name} required />
        </div>

        <div className="mb-4">
          <input type="email" name="email" id="email" className="form-control" placeholder={t.contactForm.email} required />
        </div>

        <div className="mb-4">
          <input type="text" name="phone" id="phone" className="form-control" placeholder={t.contactForm.phone} dir="ltr" defaultValue="+971 " required />
        </div>

        <div className="mb-4">
          <select name="clinic" className="form-control" aria-label={t.booking.clinic} defaultValue="" required>
            <option value="" disabled>{t.booking.chooseClinic}</option>
            {clinicsData.map((c) => <option key={c.id} value={c.id}>{c.area[lang] || c.area.en}</option>)}
          </select>
        </div>

        <div className="mb-4 mb20">
          <textarea name="message" id="message" className="form-control" placeholder={t.contactForm.message} required></textarea>
        </div>

        <div id='submit' className="mt20">
          <input 
            type='submit' 
            id='send_message' 
            value={status === 'sending' ? t.contactForm.sending : t.contactForm.send} 
            className="btn-main" 
            disabled={status === 'sending'}
          />
        </div>

        {status === 'success' && (
          <div id="success_message" className='success' style={{ display: 'block' }}>
            {t.contactForm.success}
          </div>
        )}
        
        {status === 'error' && (
          <div id="error_message" className='error' style={{ display: 'block' }}>
            {errorMessage}
          </div>
        )}
      </form>
    </div>
  );
}
