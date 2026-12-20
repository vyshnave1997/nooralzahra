'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';

/**
 * Installing the console as an app (PWA). Only /crm is installable: its manifest is public/crm.webmanifest and its
 * service worker public/crm-sw.js, both limited to /crm. The public website is not affected.
 */
type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }> };

const DISMISS_KEY = 'noor-crm-install-dismissed';
let saved: InstallEvent | null = null;
let installed = false;
const listeners = new Set<() => void>();
const tell = () => listeners.forEach((l) => l());

// Chrome and Edge announce this once, early: listen from the moment the script loads.
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    saved = e as InstallEvent;
    tell();
  });
  window.addEventListener('appinstalled', () => {
    saved = null;
    installed = true;
    tell();
  });
}

/** 'prompt': the browser can install it now. 'ios' / 'menu': the person does it by hand. 'done': running as an app. */
export type InstallMode = 'prompt' | 'ios' | 'menu' | 'desktop' | 'done';
function mode(): InstallMode {
  const standalone = window.matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone;
  if (standalone || installed) return 'done';
  if (saved) return 'prompt';
  const ua = navigator.userAgent;
  if (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return 'ios';
  return /Android/.test(ua) ? 'menu' : 'desktop';
}
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => { listeners.delete(l); };
};
export const useInstallMode = () => useSyncExternalStore<InstallMode>(subscribe, mode, () => 'done');

export async function installApp() {
  const e = saved;
  if (!e) return;
  await e.prompt();
  await e.userChoice.catch(() => null);
  saved = null; // the browser allows one prompt per event
  tell();
}

export function useCrmApp() {
  useEffect(() => {
    if ('serviceWorker' in navigator) navigator.serviceWorker.register('/crm-sw.js', { scope: '/crm' }).catch(() => {});
  }, []);
}

const HOW: Record<'ios' | 'menu' | 'desktop', string> = {
  ios: 'In Safari, tap the Share button, then “Add to Home Screen”.',
  menu: 'Open the browser menu (⋮) and tap “Install app” or “Add to Home screen”.',
  desktop: 'In Chrome or Edge, use the install icon at the end of the address bar.',
};

/** What to do to install, for the Settings page and the banner. */
export function InstallAction() {
  const m = useInstallMode();
  if (m === 'done') return <p className="ca-ok">The app is installed on this device.</p>;
  if (m === 'prompt') return <button type="button" className="ca-btn ca-btn-primary ca-btn-sm" onClick={() => void installApp()}>Install app</button>;
  return <p className="ca-install-how">{HOW[m]}</p>;
}

/** "You can install the CRM" card, shown when the console opens in a browser until it is installed or put away. */
export function InstallBanner() {
  const m = useInstallMode();
  const [hidden, setHidden] = useState(() => {
    try { return typeof window !== 'undefined' && window.localStorage.getItem(DISMISS_KEY) === '1'; } catch { return false; }
  });
  if (hidden || m === 'done' || m === 'desktop') return null;
  const phone = m !== 'prompt' || /Android/.test(navigator.userAgent);
  return (
    <div className="ca-install" role="region" aria-label="Install the app">
      <img src="/crm-icons/192.png" alt="" width={44} height={44} />
      <div>
        <strong>Install the CRM on your {phone ? 'phone' : 'computer'}</strong>
        <p>{phone ? 'Open it from your home screen like any other app.' : 'Open it in its own window, like any other app.'}</p>
        <InstallAction />
      </div>
      <button
        type="button"
        className="ca-icon-btn"
        aria-label="Not now"
        onClick={() => {
          setHidden(true);
          try { window.localStorage.setItem(DISMISS_KEY, '1'); } catch { /* shows again next time */ }
        }}
      >
        <svg width="16" height="16" viewBox="0 0 18 18" aria-hidden="true"><path d="M4 4l10 10M14 4 4 14" stroke="currentColor" strokeWidth="2" /></svg>
      </button>
    </div>
  );
}
