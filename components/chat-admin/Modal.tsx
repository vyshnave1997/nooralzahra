'use client';

import { useEffect } from 'react';

/** Centered dialog used across the staff console (bottom sheet on phones, see chat-admin.css). */
export default function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div className="ca-modal-back" onPointerDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="ca-modal" role="dialog" aria-modal="true" aria-label={title}>
        <div className="ca-modal-head">
          <h2>{title}</h2>
          <button type="button" className="ca-icon-btn" onClick={onClose} aria-label="Close">
            <svg width="16" height="16" viewBox="0 0 18 18" aria-hidden="true"><path d="M4 4l10 10M14 4 4 14" stroke="currentColor" strokeWidth="2" /></svg>
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
