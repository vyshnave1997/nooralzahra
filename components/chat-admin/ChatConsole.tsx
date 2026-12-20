'use client';

/* eslint-disable @typescript-eslint/no-explicit-any */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import Select from '@/components/ui/Select';
import CrmView, { acceptAppointment, statusLabel, type Contact } from './CrmView';
import Modal from './Modal';
import Dashboard from './Dashboard';
import AppointmentsView from './AppointmentsView';
import { JOBS, roleLabel, BRANCHES, NO_BRANCH, appointmentsOf, branchLabel, branchOf, download, downloadCsv, inBranch, isAccepted } from './shared';
import SettingsView, { SoundControls } from './SettingsView';
import { InstallBanner, useCrmApp } from './install';
import { TRANSLATE_LANGS, detectLang, langName, translate } from './translate';
import { loadSound, playSound, saveSound, unlockAudio, type SoundPrefs } from './sound';
import { HelpCenter, Tour, markTourSeen, tourSeen, type ConsoleViewName, type TourDemo } from './CrmGuide';
import { clinicsData } from '@/data/clinics';
import { SLOTS, slotLabel, bookingDay, bookingWhen, dubaiToday, type Booking } from './appointments';
import { CHAT_URL, ChatLink, type ChatMessage, type ChatProfile } from '@/lib/chat';

/**
 * Staff console for the website chat (served at /crm; /chat redirects there).
 * Signs in against the built-in chat API (POST /api/admin/login, server/chat/) and then stays live through /api/admin/live
 * (plain HTTP checked every few seconds, so it runs on Vercel; see ChatLink in lib/chat.ts).
 */

type Staff = {
  username: string;
  name: string;
  /** What they can do: an owner ("Admin" on screen) manages everything. */
  role: 'owner' | 'agent';
  /** Their role at the clinic, see JOBS. */
  job?: string;
  /** English area name of their clinic (as in a chat's profile.clinic). Empty = every branch. */
  branch?: string;
  /** Still on a password someone else chose: the tour and, from the second sign-in, a popup ask them to change it. */
  mustChange?: boolean;
  createdAt?: string; lastLoginAt?: string | null;
};
type Conv = {
  id: string;
  profile: ChatProfile;
  lang: string;
  page: string;
  userAgent: string;
  createdAt: string;
  updatedAt: string;
  lastSeen: string;
  status: 'open' | 'closed';
  unread: number;
  adminReadAt: string | null;
  visitorReadAt: string | null;
  notes: string;
  assignedTo: string | null;
  online: boolean;
  messageCount: number;
  last: { from: ChatMessage['from']; text: string; at: string } | null;
  /** Latest appointment asked for in the chat, and whether staff confirmed it. */
  booking?: Booking & {
    status: 'requested' | 'confirmed' | 'cancelled';
    confirmedBy?: string;
    confirmedAt?: string;
    cancelledBy?: string;
    cancelledAt?: string;
    reason?: string;
  };
};
type Filter = 'all' | 'forms' | 'unread' | 'bookings' | 'mine' | 'open' | 'closed';
const isRequested = (c: Conv) => c.booking?.status === 'requested';

const TOKEN_KEY = 'noor-admin-token';
const SLIM_KEY = 'noor-admin-sidebar';
const READ_IN_KEY = 'noor-admin-read-in';
const sendInFor = new Map<string, string>(); // reply language per chat, until the page is reloaded
const CANNED_KEY = 'noor-admin-canned';
const SITE_URL = typeof window === 'undefined' ? '' : window.location.origin;

const LANG_NAMES: Record<string, string> = { en: 'English', ar: 'Arabic', hi: 'Hindi', ml: 'Malayalam', fr: 'French' };
const DEFAULT_CANNED = [
  'Hello! Thanks for contacting Noor Alzahra. How can I help you today?',
  'Could you share a day and time that suits you for the appointment?',
  'Your appointment is confirmed. We look forward to seeing you!',
  'We are open every day, 10:00 AM to 10:30 PM.',
  'Our main clinic is near Al Ghubaiba Metro Station, Al Fahidi: https://maps.google.com/?q=Al+Ghubaiba+Metro+Station+Dubai',
  'Thank you for chatting with us. Have a great day!',
];

// ---------------------------------------------------------------- helpers
async function api<T = any>(path: string, token: string | null, init: RequestInit = {}): Promise<T> {
  const res = await fetch(CHAT_URL + path, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(body.error || `Request failed (${res.status})`), { status: res.status, contactAdmin: !!body.contactAdmin });
  return body as T;
}

function readLS(key: string) {
  try { return window.localStorage.getItem(key); } catch { return null; }
}
function writeLS(key: string, v: string | null) {
  try {
    if (v === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, v);
  } catch { /* ignore */ }
}

function ago(iso: string | null | undefined, nowMs: number) {
  if (!iso) return '';
  const s = Math.max(0, Math.round((nowMs - new Date(iso).getTime()) / 1000));
  if (s < 45) return 'now';
  if (s < 3600) return `${Math.round(s / 60)}m`;
  if (s < 86400) return `${Math.round(s / 3600)}h`;
  if (s < 7 * 86400) return `${Math.round(s / 86400)}d`;
  return new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
}
const clock = (iso: string) => new Date(iso).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
const fullDate = (iso: string | null | undefined) =>
  iso ? new Date(iso).toLocaleString(undefined, { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—';
function dayLabel(iso: string) {
  const d = new Date(iso);
  const today = new Date();
  const yesterday = new Date(Date.now() - 86400000);
  if (d.toDateString() === today.toDateString()) return 'Today';
  if (d.toDateString() === yesterday.toDateString()) return 'Yesterday';
  return d.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' });
}
function device(ua: string) {
  if (!ua) return 'Unknown';
  const os = /Android/.test(ua) ? 'Android' : /iPhone|iPad|iPod/.test(ua) ? 'iOS' : /Windows/.test(ua) ? 'Windows' : /Mac OS X/.test(ua) ? 'macOS' : /Linux/.test(ua) ? 'Linux' : 'Unknown OS';
  const br = /Edg\//.test(ua) ? 'Edge' : /OPR\//.test(ua) ? 'Opera' : /SamsungBrowser/.test(ua) ? 'Samsung Internet' : /Chrome\//.test(ua) ? 'Chrome' : /Firefox\//.test(ua) ? 'Firefox' : /Safari\//.test(ua) ? 'Safari' : 'Browser';
  return `${br} on ${os}${/Mobi|iPhone|Android/.test(ua) ? ' · mobile' : ''}`;
}
const displayName = (c: Conv) => c.profile.name || c.profile.phone || `Visitor ${c.id.slice(0, 6)}`;
const initials = (name: string) =>
  name.replace(/^(mr|mrs|ms|dr)\.? /i, '').replace(/[^\p{L}\p{N} ]/gu, '').split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || '?';
const waLink = (phone: string) => `https://wa.me/${phone.replace(/[^\d]/g, '')}`;

// ---------------------------------------------------------------- icons
const Icon = {
  translate: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 5h9M8.500 3v2M11 5c-.8 4-3.500 7-7 8.500M6 8.500c1.200 2.200 3 3.800 5.500 5M12.500 20 17 10l4.500 10M14 17h6" /></svg>,
  search: <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="2" /><path d="m20 20-3.5-3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>,
  send: <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12 20 4l-6 16-2.5-6.5L4 12z" fill="currentColor" /></svg>,
  back: <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5 8 12l7 7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>,
  info: <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="2" /><path d="M12 11v6M12 7.5v.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>,
  bolt: <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M13 3 5 14h6l-1 7 8-11h-6z" fill="currentColor" /></svg>,
  close: <svg width="16" height="16" viewBox="0 0 18 18" aria-hidden="true"><path d="M4 4l10 10M14 4 4 14" stroke="currentColor" strokeWidth="2" /></svg>,
  check: <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><path d="M1.5 8.5 4.5 11.5 10.5 4.5M6.5 11.5 12.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>,
  phone: <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z" fill="currentColor" /></svg>,
  wa: <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3zm4.6 12.6c-.2.6-1.1 1.1-1.6 1.2-.4.1-.9.1-1.5-.1a13 13 0 0 1-1.4-.5 10.6 10.6 0 0 1-4.1-3.6c-.3-.4-1-1.4-1-2.6s.6-1.8.9-2.1c.2-.2.5-.3.6-.3h.5c.1 0 .4 0 .6.4l.8 1.9c.1.1.1.3 0 .5l-.3.4-.4.4c-.1.1-.3.3-.1.6.2.3.7 1.2 1.5 1.9 1 .9 1.9 1.2 2.2 1.3.3.1.4.1.6-.1l.8-1c.2-.3.4-.2.6-.1l1.8.9c.3.1.4.2.5.3.1.1.1.6-.1 1.2z" fill="currentColor" /></svg>,
  filter: <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M7 12h10M10 18h4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>,
  exportTo: <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11M7.5 11l4.5 4.5 4.5-4.5M5 20h14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>,
  chevron: <svg className="ca-chev" width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></svg>,
  panel: <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v14H4zM9.5 5v14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" /></svg>,
  bell: <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 10a6 6 0 1 1 12 0c0 5 2 6.5 2 6.5H4S6 15 6 10zM10 20a2.2 2.2 0 0 0 4 0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>,
  bellOff: <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 10a6 6 0 1 1 12 0c0 5 2 6.5 2 6.5H4S6 15 6 10zM10 20a2.2 2.2 0 0 0 4 0M4 4l16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>,
  help: <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="2" /><path d="M9.5 9.5a2.5 2.5 0 1 1 3.6 2.2c-.8.4-1.1.9-1.1 1.8M12 16.8v.2" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>,
  mail: <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6.5A1.5 1.5 0 0 1 4.5 5h15A1.5 1.5 0 0 1 21 6.5v11a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5zm2 .9v.3l7 4.6 7-4.6v-.3z" fill="currentColor" /></svg>,
};

const navIcon = (d: string) => (
  <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d={d} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" /></svg>
);
const NavIcon = {
  dashboard: navIcon('M4 4h7v9H4zM13 4h7v5h-7zM13 12h7v8h-7zM4 16h7v4H4z'),
  inbox: navIcon('M4 5h16v11H10l-4 4v-4H4zM8 9h8M8 12h5'),
  customers: navIcon('M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 6M18 14.5a6.5 6.5 0 0 1 3.5 5.5'),
  calendar: navIcon('M4 6h16v14H4zM4 10.5h16M8 3.5V7M16 3.5V7M9 15l2 2 4-4'),
  settings: navIcon('M4 7h9M17 7h3M15 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM4 17h3M11 17h9M9 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4z'),
  staff: navIcon('M4 5h16v14H4zM9 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM6 16a3 3 0 0 1 6 0M15 9h2.5M15 12.5h2.5'),
};
/** Made-up visitor for the tour. Never saved or sent anywhere. */
function demoChat(): { conv: Conv; messages: ChatMessage[] } {
  const at = (minutes: number) => new Date(Date.now() - minutes * 60_000).toISOString();
  const day = new Date(Date.now() + 2 * 86400_000).toISOString().slice(0, 10);
  const profile = { name: 'Sara Example', phone: '+971 50 000 0000', email: 'sara@example.com', clinic: BRANCHES[0].value };
  const booking = { date: day, time: '17:00', service: 'Teeth whitening' };
  return {
    conv: {
      id: 'tour-example', profile, lang: 'en', page: '/services', userAgent: '', createdAt: at(6), updatedAt: at(1), lastSeen: at(0), status: 'open', unread: 0,
      adminReadAt: null, visitorReadAt: null, notes: 'Prefers evening appointments', assignedTo: null, online: true, messageCount: 4, last: null,
      booking: { ...booking, status: 'requested' },
    },
    messages: [
      { id: 'd1', from: 'visitor', text: 'Hello, do you offer teeth whitening?', at: at(6) },
      { id: 'd2', from: 'admin', by: 'You', text: 'Hello Sara! Yes, we do. Would you like to book a visit?', at: at(5) },
      { id: 'd3', from: 'visitor', text: 'Yes please, in the evening.', at: at(3) },
      { id: 'd4', from: 'visitor', text: '', at: at(1), kind: 'booking_request', booking, details: { ...profile, message: 'Is parking available?' } },
    ],
  };
}
const VIEWS: ConsoleViewName[] = ['dashboard', 'chats', 'contacts', 'appointments', 'staff', 'settings'];

// ---------------------------------------------------------------- root
export default function ChatConsole() {
  const [phase, setPhase] = useState<'checking' | 'login' | 'app'>('checking');
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<Staff | null>(null);
  const [notice, setNotice] = useState('');
  useCrmApp();

  useEffect(() => {
    const saved = readLS(TOKEN_KEY);
    if (!saved) {
      setPhase('login'); // eslint-disable-line react-hooks/set-state-in-effect
      return;
    }
    api<{ user: Staff }>('/api/admin/me', saved)
      .then(({ user: u }) => {
        setToken(saved);
        setUser(u);
        setPhase('app');
      })
      .catch((e) => {
        if (e.status === 401) writeLS(TOKEN_KEY, null);
        else setNotice(`Can’t reach the chat server at ${CHAT_URL}. Is it running?`);
        setPhase('login');
      });
  }, []);

  const signedIn = (t: string, u: Staff) => {
    writeLS(TOKEN_KEY, t);
    setToken(t);
    setUser(u);
    setNotice('');
    setPhase('app');
  };
  const signOut = useCallback((message = '') => {
    const t = readLS(TOKEN_KEY);
    if (t && !message) api('/api/admin/logout', t, { method: 'POST' }).catch(() => {});
    writeLS(TOKEN_KEY, null);
    setToken(null);
    setUser(null);
    setNotice(message);
    setPhase('login');
  }, []);

  return (
    <div className="ca-root" dir="ltr" lang="en">
      {phase === 'checking' && <div className="ca-splash"><span className="ca-spinner" aria-label="Loading" /></div>}
      {phase !== 'checking' && <InstallBanner />}
      {phase === 'login' && <LoginView onSignedIn={signedIn} notice={notice} />}
      {phase === 'app' && token && user && <ConsoleView token={token} user={user} onSignOut={signOut} onUser={setUser} />}
    </div>
  );
}

// ---------------------------------------------------------------- login
function LoginView({ onSignedIn, notice }: { onSignedIn: (t: string, u: Staff) => void; notice: string }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [locked, setLocked] = useState(false); // too many wrong tries

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password) {
      setError('Enter your email and password.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const r = await api<{ token: string; user: Staff }>('/api/admin/login', null, {
        method: 'POST',
        body: JSON.stringify({ username: username.trim(), password }),
      });
      onSignedIn(r.token, r.user);
    } catch (err: any) {
      setError(err.status ? err.message : `Can’t reach the chat server at ${CHAT_URL}. Is it running?`);
      setLocked(!!err.contactAdmin);
      setBusy(false);
    }
  };

  return (
    <main className="ca-login">
      <form className="ca-login-card" onSubmit={submit} noValidate>
        <img src="/images/logo/Noor-AlZahra.webp" alt="Noor Alzahra Clinic" width={150} height={56} />
        <h1>Clinic console</h1>
        <p className="ca-muted">Sign in to see chats, customers and appointments.</p>
        {notice && <p className="ca-alert">{notice}</p>}
        <label className="ca-field">
          <span>Email</span>
          <input type="email" inputMode="email" value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" autoCapitalize="none" spellCheck={false} autoFocus />
        </label>
        <label className="ca-field">
          <span>Password</span>
          <span className="ca-pass">
            <input type={show ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
            <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide password' : 'Show password'}>{show ? 'Hide' : 'Show'}</button>
          </span>
        </label>
        {error && <p className="ca-error" role="alert">{error}</p>}
        <button type="submit" className="ca-btn ca-btn-primary ca-btn-block" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
        <Link className="ca-back" href="/">← Back to the website</Link>
      </form>
      {locked && (
        <Modal title="Can’t sign in?" onClose={() => setLocked(false)}>
          <p>The email or password was wrong 6 times. Please contact the admin for your email and password.</p>
          <p className="ca-muted">The admin can reset your password in the Staff section. You can also try again in 15 minutes.</p>
          <div className="ca-modal-actions"><button type="button" className="ca-btn ca-btn-primary" onClick={() => setLocked(false)} autoFocus>OK</button></div>
        </Modal>
      )}
    </main>
  );
}

type Popup = { id: string; title: string; text: string; kind: string; /** Stays until it is closed. */ stay?: boolean };

/** One popup in the corner. It goes away by itself after a while, but not while the pointer is on it. */
function PopupCard({ popup, onOpen, onClose }: { popup: Popup; onOpen: () => void; onClose: () => void }) {
  const [held, setHeld] = useState(false);
  const close = useRef(onClose);
  useEffect(() => {
    close.current = onClose;
  });
  useEffect(() => {
    if (popup.stay || held) return;
    const id = setTimeout(() => close.current(), 15_000);
    return () => clearTimeout(id);
  }, [popup, held]);
  return (
    <div className="ca-popup" onPointerEnter={() => setHeld(true)} onPointerLeave={() => setHeld(false)}>
      <span className="ca-popup-icon" aria-hidden="true">{NavIcon.inbox}</span>
      <div>
        <small>{popup.kind}</small>
        <strong dir="auto">{popup.title}</strong>
        {popup.text && <p dir="auto">{popup.text}</p>}
        <button type="button" className="ca-btn ca-btn-primary ca-btn-sm" onClick={onOpen}>{popup.id === 'inbox' ? 'Open inbox' : 'Open'}</button>
      </div>
      <button type="button" className="ca-icon-btn" onClick={onClose} aria-label="Close">{Icon.close}</button>
    </div>
  );
}

// ---------------------------------------------------------------- console
function ConsoleView({ token, user, onSignOut, onUser }: { token: string; user: Staff; onSignOut: (msg?: string) => void; onUser: (u: Staff) => void }) {
  const [convs, setConvs] = useState<Record<string, Conv>>({});
  const [msgs, setMsgs] = useState<Record<string, ChatMessage[]>>({});
  const [selected, setSelected] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>('all');
  const [query, setQuery] = useState('');
  const [assignee, setAssignee] = useState('');
  const [period, setPeriod] = useState('');
  const [tools, setTools] = useState(false);
  const [folded, setFolded] = useState<string[]>(['closed']);
  const [listHidden, setListHidden] = useState(false);
  // Sidebar with icons only: the person's choice, or by default on narrower screens.
  const [slim, setSlim] = useState(() => {
    const v = readLS(SLIM_KEY);
    return v ? v === 'slim' : window.matchMedia('(max-width: 1199px)').matches;
  });
  const toggleSlim = () => {
    setSlim(!slim);
    writeLS(SLIM_KEY, slim ? 'wide' : 'slim');
  };
  const [typing, setTyping] = useState<Record<string, number>>({});
  const [autoReply, setAutoReply] = useState(true);
  const [online, setOnline] = useState<{ username: string; name: string; branch?: string }[]>([]);
  const [conn, setConn] = useState<'connecting' | 'open' | 'closed'>('connecting');
  const [sound, setSound] = useState<SoundPrefs>(loadSound);
  const [bellOpen, setBellOpen] = useState(false);
  const [notifyPerm, setNotifyPerm] = useState<NotificationPermission | 'unsupported'>('default');
  const [showDetails, setShowDetails] = useState(true);
  const [mobileThread, setMobileThread] = useState(false);
  const [staff, setStaff] = useState<Staff[]>([]);
  const [maxStaff, setMaxStaff] = useState(10);
  // Still on the default password: the first time the tour mentions it, after that a popup does.
  const [modal, setModal] = useState<null | 'password' | 'default'>(() => (user.mustChange && tourSeen(user.username) ? 'default' : null));
  const [view, setView] = useState<ConsoleViewName>(() => {
    // Reloading stays in the same section.
    const h = window.location.hash.slice(1) as ConsoleViewName;
    return VIEWS.includes(h) ? h : 'dashboard';
  });
  // The owner can look at one branch at a time; staff only ever receive their own.
  const [branch, setBranch] = useState('');
  const [customerStatus, setCustomerStatus] = useState('all');
  const isOwner = user.role === 'owner';
  const [contacts, setContacts] = useState<Record<string, Contact>>({});
  const [openContact, setOpenContact] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [help, setHelp] = useState(false);
  // First sign-in of this account on this device.
  const [tour, setTour] = useState<null | 'all' | 'staff'>(() => (tourSeen(user.username) ? null : 'all'));
  const [loaded, setLoaded] = useState({ chats: false, contacts: false });
  const greeted = useRef(false);
  const [demo, setDemo] = useState<TourDemo | null>(null); // example content the tour is showing
  const [example] = useState(demoChat);
  const endTour = () => {
    markTourSeen(user.username);
    setTour(null);
    setDemo(null);
  };

  const wsRef = useRef<ChatLink | null>(null);
  const selectedRef = useRef<string | null>(null);
  const soundRef = useRef(sound);
  const convsRef = useRef(convs);
  const handlerRef = useRef<(d: any) => void>(() => {});
  const openRef = useRef<(id: string) => void>(() => {});

  useEffect(() => {
    selectedRef.current = selected;
    soundRef.current = sound;
    convsRef.current = convs;
  });

  const send = useCallback((frame: object) => {
    const ws = wsRef.current;
    if (ws && ws.readyState === ChatLink.OPEN) {
      ws.send(frame);
      return true;
    }
    return false;
  }, []);

  const loadStaff = useCallback(() => {
    api<{ admins: Staff[]; maxStaff?: number }>('/api/admin/admins', token)
      .then((r) => {
        setStaff(r.admins);
        if (typeof r.maxStaff === 'number') setMaxStaff(r.maxStaff);
      })
      .catch(() => {});
  }, [token]);

  // Preferences, clock, staff list.
  useEffect(() => {
    setNotifyPerm(typeof Notification === 'undefined' ? 'unsupported' : Notification.permission);
    loadStaff();
    api<{ contacts: Contact[] }>('/api/admin/contacts', token)
      .then((r) => setContacts(Object.fromEntries(r.contacts.map((c) => [c.id, c]))))
      .catch(() => {})
      .finally(() => setLoaded((p) => ({ ...p, contacts: true })));
    const id = setInterval(() => setNowMs(Date.now()), 30_000);
    return () => clearInterval(id);
  }, [loadStaff, token]);

  useEffect(() => {
    document.addEventListener('pointerdown', unlockAudio);
    document.addEventListener('keydown', unlockAudio);
    return () => {
      document.removeEventListener('pointerdown', unlockAudio);
      document.removeEventListener('keydown', unlockAudio);
    };
  }, []);

  // Browsers slow a hidden tab's timers to about one a minute, too slow to hear a new chat in time.
  // A worker's timer isn't slowed down, so it keeps the console checking while it sits in the background.
  useEffect(() => {
    let worker: Worker | null = null;
    let url = '';
    try {
      url = URL.createObjectURL(new Blob(['setInterval(() => postMessage(0), 4000)'], { type: 'text/javascript' }));
      worker = new Worker(url);
      worker.onmessage = () => {
        if (document.visibilityState === 'hidden' && wsRef.current?.readyState === ChatLink.OPEN) wsRef.current.pollNow();
      };
    } catch { /* the normal, slower checks still run */ }
    return () => {
      worker?.terminate();
      if (url) URL.revokeObjectURL(url);
    };
  }, []);

  // Popups inside the console: each new message or form, and on opening it, how much is waiting.
  const [popups, setPopups] = useState<Popup[]>([]);
  const closePopup = (id: string) => setPopups((p) => p.filter((x) => x.id !== id));
  const showPopup = (popup: Popup) => setPopups((p) => [popup, ...p.filter((x) => x.id !== popup.id)].slice(0, 3));

  const alertNew = (id: string, m: { text: string }, c: Conv | undefined = convsRef.current[id], heading = '') => {
    playSound(soundRef.current);
    const title = heading || (c ? displayName(c) : 'New chat message');
    if (selectedRef.current !== id || view !== 'chats' || document.visibilityState !== 'visible') {
      showPopup({ id, title, text: m.text, kind: id.startsWith('form:') ? 'Website form' : 'New message' });
    }
    const hidden = document.visibilityState !== 'visible';
    if (typeof Notification !== 'undefined' && Notification.permission === 'granted' && (hidden || selectedRef.current !== id)) {
      const options = { body: m.text.slice(0, 140), tag: id, icon: '/crm-icons/192.png' };
      // Phones only allow alerts through the service worker (its click handler posts 'open-chat' back).
      void navigator.serviceWorker?.getRegistration('/crm').then((reg) => {
        if (reg?.active) return reg.showNotification(title, options);
        const n = new Notification(title, options);
        n.onclick = () => {
          window.focus();
          openRef.current(id);
          n.close();
        };
      }).catch(() => {});
    }
  };

  handlerRef.current = (d: any) => {
    switch (d.type) {
      case 'init':
        setConvs(Object.fromEntries((d.conversations as Conv[]).map((c) => [c.id, c])));
        setAutoReply(d.settings?.autoReply !== false);
        setOnline(d.staff || []);
        if (d.user && (d.user.name !== user.name || d.user.role !== user.role || d.user.branch !== user.branch)) onUser({ ...user, ...d.user });
        if (selectedRef.current) send({ type: 'open', visitorId: selectedRef.current });
        setLoaded((p) => ({ ...p, chats: true }));
        break;
      case 'conversation': {
        // A new visitor is waiting, even before their first message.
        const c: Conv = d.conversation;
        if (!convsRef.current[c.id] && c.unread && !c.messageCount) alertNew(c.id, { text: 'Started a chat' }, c);
        setConvs((p) => ({ ...p, [c.id]: c }));
        break;
      }
      case 'history':
        setMsgs((p) => ({ ...p, [d.visitorId]: d.messages }));
        break;
      case 'message': {
        const id: string = d.visitorId;
        const m: ChatMessage = d.message;
        setMsgs((p) => (p[id] ? { ...p, [id]: p[id].some((x) => x.id === m.id) ? p[id] : [...p[id], m] } : p));
        setTyping((p) => {
          if (!p[id]) return p;
          const next = { ...p };
          delete next[id];
          return next;
        });
        if (m.from === 'visitor') {
          alertNew(id, m);
          if (selectedRef.current === id && document.visibilityState === 'visible') send({ type: 'read', visitorId: id });
        }
        break;
      }
      case 'typing': {
        const id: string = d.visitorId;
        const at = Date.now();
        setTyping((p) => ({ ...p, [id]: at }));
        setTimeout(() => setTyping((p) => {
          if (p[id] !== at) return p;
          const next = { ...p };
          delete next[id];
          return next;
        }), 4000);
        break;
      }
      case 'removed':
        setConvs((p) => {
          const next = { ...p };
          delete next[d.visitorId];
          return next;
        });
        if (selectedRef.current === d.visitorId) {
          setSelected(null);
          setMobileThread(false);
        }
        break;
      case 'settings':
        setAutoReply(d.settings?.autoReply !== false);
        break;
      case 'contact':
        if (d.contact.formPending && d.contact.updatedBy === 'website') {
          alertNew(`form:${d.contact.id}`, { text: d.contact.request || d.contact.interest || '' }, undefined, `${d.contact.lastForm === 'booking' ? 'Booking form' : 'Contact form'}: ${d.contact.name || d.contact.phone}`);
        }
        setContacts((p) => ({ ...p, [d.contact.id]: { ...p[d.contact.id], ...d.contact } }));
        break;
      case 'contact_removed':
        setContacts((p) => {
          const next = { ...p };
          delete next[d.id];
          return next;
        });
        break;
      case 'agents':
        // Sent with every check: only update when someone came or went.
        setOnline((p) => (JSON.stringify(p) === JSON.stringify(d.staff || []) ? p : d.staff || []));
        break;
      case 'online': {
        // Visitors whose chat is open right now.
        const ids = new Set<string>(d.ids || []);
        setConvs((p) => {
          let next: typeof p | null = null;
          for (const c of Object.values(p)) {
            const on = ids.has(c.id);
            if (!!c.online !== on) {
              next ??= { ...p };
              next[c.id] = { ...c, online: on };
            }
          }
          return next ?? p;
        });
        break;
      }
      case 'error':
        if (d.code === 'booking') alert('That appointment time isn’t valid any more (it may have passed). Pick another day or time.');
        if (d.code === 'booking_cancel') alert('This appointment was already cancelled.');
        break;
      default:
        break;
    }
  };

  // Live connection.
  useEffect(() => {
    let ws: ChatLink | null = null;
    let retry = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let stopped = false;
    const open = () => {
      setConn('connecting');
      ws = new ChatLink(`${CHAT_URL}/api/admin/live`, undefined, { Authorization: `Bearer ${token}` });
      wsRef.current = ws;
      ws.onopen = () => {
        retry = 0;
        setConn('open');
      };
      ws.onmessage = (frame) => handlerRef.current(frame);
      const self = ws;
      ws.onclose = (e) => {
        // Only forget this socket if it is still the current one (React runs effects twice in development).
        if (wsRef.current === self) wsRef.current = null;
        if (stopped) return;
        if (e.code === 4001) {
          onSignOut('Your session ended. Please sign in again.');
          return;
        }
        setConn('closed');
        timer = setTimeout(open, Math.min(1000 * 2 ** retry++, 15000));
      };
    };
    open();
    return () => {
      stopped = true;
      clearTimeout(timer);
      ws?.close();
    };
  }, [token, onSignOut]);

  // Mark the open conversation read when the tab comes back into view.
  useEffect(() => {
    const onVis = () => {
      const id = selectedRef.current;
      if (document.visibilityState === 'visible' && id && convsRef.current[id]?.unread) send({ type: 'read', visitorId: id });
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, [send]);

  const branchConvs = useMemo(() => Object.values(convs).filter((c) => inBranch(branch, c.profile.clinic)), [convs, branch]);
  const branchContacts = useMemo(() => Object.values(contacts).filter((c) => inBranch(branch, c.clinic)), [contacts, branch]);
  const appointments = useMemo(
    () => appointmentsOf(branchContacts, Object.fromEntries(Object.values(convs).map((c) => [c.id, c.booking]))),
    [branchContacts, convs],
  );
  const totalUnread = branchContacts.filter((c) => c.formPending).length + branchConvs.reduce((n, c) => n + (c.unread || 0), 0);
  useEffect(() => {
    if (greeted.current || !loaded.chats || !loaded.contacts) return;
    greeted.current = true;
    if (totalUnread) setPopups((p) => [...p, { id: 'inbox', title: `${totalUnread} new ${totalUnread === 1 ? 'message is' : 'messages are'} waiting`, text: 'Open the inbox to answer.', kind: 'Inbox', stay: true }]); // eslint-disable-line react-hooks/set-state-in-effect
  }, [loaded, totalUnread]);
  const newContacts = branchContacts.filter((c) => c.status === 'new').length;
  const today = dubaiToday();
  const toConfirm = appointments.filter((a) => a.state === 'requested' && a.date >= today).length;

  useEffect(() => {
    window.history.replaceState(null, '', `#${view}`);
  }, [view]);
  const go = (v: ConsoleViewName) => {
    if (v === 'contacts') setCustomerStatus('all');
    setMobileThread(false);
    setView(v);
    if (v === 'chats') closePopup('inbox');
  };
  const showChat = (id: string) => {
    setView('chats');
    openConv(id);
  };
  const showContact = (id: string) => {
    setOpenContact(id);
    setView('contacts');
  };
  useEffect(() => {
    document.title = `${totalUnread ? `(${totalUnread}) ` : ''}Clinic console · Noor Alzahra`;
  }, [totalUnread]);

  function openConv(id: string) {
    setView('chats');
    setSelected(id);
    setMobileThread(true);
    // On tablets and phones the details panel covers the thread, so open chats without it.
    if (window.matchMedia('(max-width: 1199px)').matches) setShowDetails(false);
    send({ type: 'open', visitorId: id });
  }

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return branchConvs
      .filter((c) => {
        if (assignee && (assignee === 'none' ? !!c.assignedTo : c.assignedTo !== assignee)) return false;
        if (period && Date.parse(c.updatedAt) < Date.now() - Number(period) * 86400_000) return false;
        if (filter === 'forms') return false;
        if (filter === 'unread' && !c.unread) return false;
        if (filter === 'bookings' && !isRequested(c)) return false;
        if (filter === 'mine' && c.assignedTo !== user.username) return false;
        if (filter === 'open' && c.status !== 'open') return false;
        if (filter === 'closed' && c.status !== 'closed') return false;
        if (!q) return true;
        return [c.profile.name, c.profile.phone, c.profile.email, c.profile.clinic, c.last?.text, c.id].some((v) => v && v.toLowerCase().includes(q));
      })
      .sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1));
  }, [branchConvs, filter, query, assignee, period, user.username]);

  // Enquiries from the website's booking and contact forms. They have no chat, so they open the customer.
  const pendingForms = branchContacts.filter((c) => c.formPending);
  const forms = pendingForms
    .filter((c) => ['all', 'forms', 'unread'].includes(filter) || (filter === 'bookings' && c.lastForm === 'booking') || (filter === 'mine' && c.owner === user.username))
    .filter((c) => !assignee || (assignee === 'none' ? !c.owner : c.owner === assignee))
    .filter((c) => !query.trim() || [c.name, c.phone, c.email, c.request].some((v) => v?.toLowerCase().includes(query.trim().toLowerCase())))
    .sort((a, b) => ((a.formAt || '') < (b.formAt || '') ? 1 : -1));
  const formDone = (id: string) => api<{ contact: Contact }>(`/api/admin/contacts/${id}`, token, { method: 'PATCH', body: JSON.stringify({ formPending: false }) })
    .then((r) => setContacts((p) => ({ ...p, [id]: { ...p[id], ...r.contact } })))
    .catch((e) => alert(e.message));

  /** Accept a booking form as requested. When that isn't possible (no time given, or it has passed) the customer opens. */
  const accepting = useRef(new Set<string>());
  const accept = async (c: Contact) => {
    if (accepting.current.has(c.id)) return; // clicked twice
    accepting.current.add(c.id);
    const chat = !!c.conversationId && !!convs[c.conversationId];
    try {
      const contact = await acceptAppointment(c, token, chat);
      setContacts((p) => ({ ...p, [c.id]: { ...p[c.id], ...contact } }));
      showPopup({ id: `form:${c.id}`, kind: 'Appointment accepted', title: `${c.name || c.phone} · ${bookingWhen(contact.appointment!)}`, text: chat ? 'They are told in the website chat.' : 'Open it to send the confirmation on WhatsApp, or call them.' });
    } catch (e) {
      alert((e as Error).message);
      showContact(c.id);
    } finally {
      accepting.current.delete(c.id);
    }
  };

  // Grouped by what needs doing first.
  const groups = [
    { key: 'waiting', label: 'Waiting for a reply', list: list.filter((c) => c.unread > 0) },
    { key: 'requests', label: 'Appointments to confirm', list: list.filter((c) => !c.unread && isRequested(c) && c.status === 'open') },
    { key: 'open', label: 'Open', list: list.filter((c) => !c.unread && !isRequested(c) && c.status === 'open') },
    { key: 'closed', label: 'Closed', list: list.filter((c) => !c.unread && c.status === 'closed') },
  ].filter((g) => g.list.length);

  const counts = useMemo(() => {
    const all = branchConvs;
    return {
      all: all.length,
      forms: branchContacts.filter((c) => c.formPending).length,
      unread: all.filter((c) => c.unread).length,
      bookings: all.filter(isRequested).length,
      mine: all.filter((c) => c.assignedTo === user.username).length,
      open: all.filter((c) => c.status === 'open').length,
      closed: all.filter((c) => c.status === 'closed').length,
    };
  }, [branchConvs, branchContacts, user.username]);

  const inExample = demo === 'chat' || demo === 'details';
  const conv = inExample ? example.conv : selected ? convs[selected] : null;
  const threadMsgs = inExample ? example.messages : conv ? msgs[conv.id] : undefined;
  const sendFrom = inExample ? () => false : send;
  const detailsOpen = inExample ? demo === 'details' : showDetails;

  const changeSound = (p: SoundPrefs) => {
    setSound(p);
    saveSound(p);
  };
  useEffect(() => {
    openRef.current = (id) => (id.startsWith('form:') ? showContact(id.slice(5)) : openConv(id));
  });
  useEffect(() => {
    const onMsg = (e: MessageEvent) => e.data?.type === 'open-chat' && openRef.current(e.data.id);
    navigator.serviceWorker?.addEventListener('message', onMsg);
    return () => navigator.serviceWorker?.removeEventListener('message', onMsg);
  }, []);
  const enableNotifications = async () => {
    if (typeof Notification === 'undefined') return;
    setNotifyPerm(await Notification.requestPermission());
  };
  /** Sent in small parts, so a large backup stays under the host's request limit. */
  const importAll = async (file: File) => {
    const data = JSON.parse(await file.text());
    if (!Array.isArray(data?.conversations)) throw new Error('This is not a CRM backup file.');
    const total = { conversations: 0, messages: 0, contacts: 0 };
    const post = async (part: object) => {
      const r = await api<typeof total>('/api/admin/import', token, { method: 'POST', body: JSON.stringify(part) });
      total.conversations += r.conversations;
      total.messages += r.messages;
      total.contacts += r.contacts;
    };
    for (const key of ['conversations', 'contacts'] as const) {
      let part: unknown[] = [];
      let size = 0;
      for (const item of data[key] || []) {
        const n = JSON.stringify(item).length;
        if (part.length && size + n > 1_000_000) {
          await post({ [key]: part });
          part = [];
          size = 0;
        }
        part.push(item);
        size += n;
      }
      if (part.length) await post({ [key]: part });
    }
    return total;
  };
  const exportAll = async () => {
    try {
      const data = await api('/api/admin/export', token);
      download(`noor-chats-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(data, null, 2), 'application/json');
    } catch (e: any) {
      alert(e.message);
    }
  };

  const exportChats = () => downloadCsv(
    'chats',
    ['Name', 'Phone', 'Email', 'Branch', 'Status', 'Assigned to', 'Language', 'Messages', 'Last message', 'Appointment', 'Appointment status', 'Treatment', 'Notes', 'Started', 'Last activity'],
    list.map((c) => [
      c.profile.name, c.profile.phone, c.profile.email, branchOf(c.profile.clinic), c.status, staff.find((s) => s.username === c.assignedTo)?.name || c.assignedTo,
      LANG_NAMES[c.lang] || c.lang, c.messageCount, c.last?.text, c.booking ? `${c.booking.date} ${c.booking.time}` : '', c.booking?.status, c.booking?.service, c.notes, c.createdAt, c.updatedAt,
    ]),
  );

  /** The dashboard for one branch, or (Staff section) exactly what `person` works with. */
  const dashboard = (scope: string, person?: { staff: Staff; head: React.ReactNode; extra: React.ReactNode }) => {
    const who = person?.staff.username;
    const chats = who ? Object.values(convs).filter((c) => inBranch(scope, c.profile.clinic) || c.assignedTo === who) : branchConvs;
    const people = who ? Object.values(contacts).filter((c) => inBranch(scope, c.clinic) || c.owner === who) : branchContacts;
    const visits = who ? appointmentsOf(people, Object.fromEntries(Object.values(convs).map((c) => [c.id, c.booking]))) : appointments;
    const open = (then: () => void) => () => {
      if (person) setBranch(scope);
      then();
    };
    return (
      <Dashboard
        name={user.name}
        head={person?.head}
        extra={person?.extra}
        contacts={people}
        appointments={visits}
        waiting={chats.filter((c) => c.unread > 0).sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1)).map((c) => ({
          id: c.id, name: displayName(c), text: c.last?.text || 'Started a chat', ago: ago(c.updatedAt, nowMs), clinic: c.profile.clinic, unread: c.unread,
        }))}
        requests={chats.filter(isRequested).length}
        openChats={chats.filter((c) => c.status === 'open').map((c) => c.profile.clinic)}
        branchStaff={online.map((s) => s.branch || '')}
        showBranches={isOwner && !scope && !person}
        onInbox={(f) => open(() => {
          setFilter(f);
          go('chats');
        })()}
        onCustomers={(s) => open(() => {
          setCustomerStatus(s);
          setView('contacts');
        })()}
        onAppointments={open(() => go('appointments'))}
        onOpenChat={(id) => open(() => showChat(id))()}
        onOpenContact={(id) => open(() => showContact(id))()}
      />
    );
  };

  return (
    <div className={`ca-app${view !== 'chats' ? ' is-crm' : ''}${mobileThread || inExample ? ' is-thread' : ''}${slim ? ' is-slim' : ''}${listHidden && conv ? ' no-list' : ''}${detailsOpen && conv ? ' has-details' : ''}`}>
      <nav className="ca-nav" aria-label="Console sections">
        {/* A real link: loads the console afresh, and never leaves it. */}
        <a href="/crm" className="ca-brand" title="Refresh">
          <img src="/icon.png" alt="" width={34} height={34} />
          <span>Noor Alzahra</span>
        </a>
        <div className="ca-nav-main">
          {([
            ['dashboard', 'Dashboard', NavIcon.dashboard, 0],
            ['chats', 'Inbox', NavIcon.inbox, totalUnread],
            ['contacts', 'Customers', NavIcon.customers, newContacts],
            ['appointments', 'Appointments', NavIcon.calendar, toConfirm],
            ['staff', 'Staff', NavIcon.staff, 0],
          ] as const).map(([key, label, icon, n]) => (
            <button key={key} type="button" className={view === key ? 'is-active' : ''} aria-current={view === key ? 'page' : undefined} title={label} onClick={() => go(key)}>
              {icon}<span>{label}</span>{n > 0 && <span className="ca-badge">{n}</span>}
            </button>
          ))}
        </div>
        <button type="button" className="ca-slim-btn" aria-expanded={!slim} aria-label={slim ? 'Expand the sidebar' : 'Collapse the sidebar'} title={slim ? 'Expand' : 'Collapse'} onClick={toggleSlim}>{Icon.panel}<span>Collapse</span></button>
        <button type="button" className={`ca-set-btn${view === 'settings' ? ' is-active' : ''}`} title="Settings" onClick={() => go('settings')}>{NavIcon.settings}<span>Settings</span></button>
        <button type="button" className="ca-help-btn" title="Help center" onClick={() => setHelp(true)}>{Icon.help}<span>Help center</span></button>
      </nav>

      {/* A div, not <header>: the site's legacy template CSS restyles every <header> on small screens. */}
      <div className="ca-top" role="banner">
        {isOwner ? (
          <div className="ca-branch">
            <Select value={branch} onChange={setBranch} aria-label="Branch" options={[{ value: '', label: 'All branches' }, ...BRANCHES, { value: NO_BRANCH, label: 'No branch yet' }]} />
          </div>
        ) : <strong className="ca-branch-name">{branchLabel(user.branch)}</strong>}
        <span className={`ca-conn is-${conn}`}>{conn === 'open' ? 'Connected' : conn === 'connecting' ? 'Connecting…' : 'Reconnecting…'}</span>
        <span className="ca-online" title={online.map((s) => s.name).join(', ')}>{online.length} staff online</span>
        <div className="ca-top-actions">
          {isOwner && (
            <label className="ca-switch" title="The assistant answers common questions until a staff member replies">
              <input type="checkbox" checked={autoReply} onChange={(e) => send({ type: 'settings', autoReply: e.target.checked })} />
              <span className="ca-switch-ui" aria-hidden="true" />
              <span>Auto-reply</span>
            </label>
          )}
          <div className="ca-menu">
            <button type="button" className={`ca-sound${sound.on ? '' : ' is-off'}`} aria-haspopup="dialog" aria-expanded={bellOpen} onClick={() => { setBellOpen((o) => !o); setMenuOpen(false); }}>
              {sound.on ? Icon.bell : Icon.bellOff}
              <span className="ca-hide-sm">{sound.on ? 'Sound on' : 'Sound off'}</span>
            </button>
            {bellOpen && <div className="ca-menu-list ca-bell-menu" role="dialog" aria-label="Sound"><SoundControls compact value={sound} onChange={changeSound} /></div>}
          </div>
          <button type="button" className="ca-top-help" onClick={() => setHelp(true)} aria-label="Help center">{Icon.help}</button>
          <div className="ca-menu ca-user">
            <button type="button" className="ca-btn ca-btn-ghost" aria-haspopup="menu" aria-expanded={menuOpen} onClick={() => { setMenuOpen((o) => !o); setBellOpen(false); }}>
              <span className="ca-avatar ca-avatar-sm">{initials(user.name)}</span>
              <span className="ca-hide-sm">{user.name}</span>
            </button>
            {menuOpen && (
              <div className="ca-menu-list" role="menu" onClick={() => setMenuOpen(false)}>
                <p className="ca-menu-head">{user.name}<small>{user.username} · {isOwner ? roleLabel(user) : `${roleLabel(user)}, ${branchLabel(user.branch)}`}</small></p>
                <button type="button" role="menuitem" onClick={() => go('settings')}>Settings</button>
                <button type="button" role="menuitem" onClick={() => setModal('password')}>Change my password</button>
                {notifyPerm === 'default' && <button type="button" role="menuitem" onClick={enableNotifications}>Turn on desktop alerts</button>}
                {notifyPerm === 'denied' && <span className="ca-menu-note">Desktop alerts are blocked in this browser</span>}
                <button type="button" role="menuitem" onClick={() => setHelp(true)}>Help center</button>
                <button type="button" role="menuitem" className="is-danger" onClick={() => onSignOut()}>Sign out</button>
              </div>
            )}
          </div>
        </div>
      </div>

      {view === 'dashboard' && dashboard(branch)}

      {view === 'settings' && (
        <SettingsView
          sound={sound}
          onSound={changeSound}
          notify={notifyPerm}
          onNotify={enableNotifications}
          onPassword={() => setModal('password')}
          onTour={() => setTour('all')}
          onStaffTour={isOwner ? () => setTour('staff') : undefined}
          onExport={isOwner ? exportAll : undefined}
          onImport={isOwner ? importAll : undefined}
        />
      )}

      {view === 'appointments' && <AppointmentsView onAccept={accept} appointments={appointments} staff={staff} onOpenContact={showContact} onOpenChat={showChat} hasChat={(id) => !!convs[id]} />}

      {view === 'contacts' && (
        <CrmView
          token={token}
          contacts={contacts}
          branch={branch}
          initialStatus={customerStatus}
          staff={staff}
          me={user}
          open={openContact}
          setOpen={setOpenContact}
          hasChat={(id) => !!convs[id]}
          onOpenChat={showChat}
        />
      )}

      {view === 'staff' && (
        <StaffView
          token={token}
          me={user}
          staff={staff}
          maxStaff={maxStaff}
          online={online}
          convs={convs}
          contacts={contacts}
          nowMs={nowMs}
          reload={loadStaff}
          onShowChats={() => go('chats')}
          onChangePassword={() => setModal('password')}
          demo={demo === 'staff'}
          renderDashboard={(s, head, extra) => dashboard(s.role === 'owner' ? '' : s.branch || '', { staff: s, head, extra })}
          onShowHow={() => setTour('staff')}
        />
      )}

      <aside className="ca-list" aria-label="Conversations">
        <div className="ca-list-head">
          <div className="ca-search">
            {Icon.search}
            <input type="search" placeholder="Search chats" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search conversations" />
          </div>
          <button type="button" className={`ca-icon-btn${tools || assignee || period ? ' is-on' : ''}`} aria-expanded={tools} aria-label="More filters" title="More filters" onClick={() => setTools((o) => !o)}>{Icon.filter}</button>
          <button type="button" className="ca-icon-btn" aria-label="Export the chats shown to Excel" title="Export the chats shown to Excel (CSV)" disabled={!list.length} onClick={exportChats}>{Icon.exportTo}</button>
        </div>
        {tools && (
          <div className="ca-list-tools">
            <Select value={assignee} onChange={setAssignee} aria-label="Assigned to" options={[{ value: '', label: 'Anyone' }, { value: 'none', label: 'Not assigned' }, ...staff.map((x) => ({ value: x.username, label: x.name }))]} />
            <Select value={period} onChange={setPeriod} aria-label="Period" options={[{ value: '', label: 'Any time' }, { value: '1', label: 'Last 24 hours' }, { value: '7', label: 'Last 7 days' }, { value: '30', label: 'Last 30 days' }]} />
          </div>
        )}
        <div className="ca-filters" role="group" aria-label="Filter conversations">
          {(['all', 'forms', 'unread', 'bookings', 'mine', 'open', 'closed'] as Filter[]).map((f) => (
            <button
              key={f}
              type="button"
              aria-pressed={filter === f}
              className={filter === f ? 'is-active' : ''}
              onClick={() => {
                setFilter(f);
                if (f === 'closed') setFolded((p) => p.filter((k) => k !== 'closed'));
              }}
            >
              {f[0].toUpperCase() + f.slice(1)}
              <span>{counts[f]}</span>
            </button>
          ))}
        </div>
        <div className="ca-convs">
          {forms.length > 0 && (
            <section>
              <p className="ca-group is-fixed"><span>Website forms</span><small>{forms.length}</small></p>
              <ul>
                {forms.map((c) => (
                  <li key={c.id} className="ca-formrow">
                    <button type="button" className="ca-conv is-unread" onClick={() => showContact(c.id)}>
                      <span className="ca-avatar">{initials(c.name || '?')}</span>
                      <span className="ca-conv-main">
                        <span className="ca-conv-row"><strong dir="auto">{c.name || c.phone}</strong><time>{ago(c.formAt, nowMs)}</time></span>
                        <span className="ca-formtext" dir="auto">{c.request || (c.lastForm === 'booking' ? c.interest || 'Appointment request' : 'No message')}</span>
                        <span className="ca-conv-meta">
                          <b className={c.lastForm === 'booking' ? 'is-request' : 'is-booked'}>{c.lastForm === 'booking' ? 'Booking form' : 'Contact form'}</b>
                          {[c.lastForm === 'booking' && c.appointment ? bookingWhen(c.appointment) : '', branchOf(c.clinic) || 'No branch'].filter(Boolean).join(' · ')}
                        </span>
                      </span>
                    </button>
                    <div className="ca-formrow-actions">
                      {c.lastForm === 'booking' && c.appointment && !isAccepted(c, c.conversationId ? convs[c.conversationId]?.booking : undefined) && <button type="button" className="ca-btn ca-btn-primary ca-btn-sm" onClick={() => accept(c)}>Accept</button>}
                      <button type="button" className="ca-link" onClick={() => formDone(c.id)}>Mark as done</button>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {list.length === 0 && !forms.length && <p className="ca-empty">{branchConvs.length ? filter === 'forms' ? 'No new enquiries from the booking and contact forms.' : 'No conversations match.' : 'No chats yet. New website chats appear here.'}</p>}
          {groups.map((g) => (
            <section key={g.key}>
              <button type="button" className="ca-group" aria-expanded={!folded.includes(g.key)} onClick={() => setFolded((p) => (p.includes(g.key) ? p.filter((k) => k !== g.key) : [...p, g.key]))}>
                {Icon.chevron}<span>{g.label}</span><small>{g.list.length}</small>
              </button>
              {!folded.includes(g.key) && (
                <ul>
                  {g.list.map((c) => (
                    <li key={c.id}>
                      <button type="button" className={`ca-conv${selected === c.id ? ' is-selected' : ''}${c.unread ? ' is-unread' : ''}`} onClick={() => openConv(c.id)}>
                        <span className="ca-avatar">
                          {initials(displayName(c))}
                          {c.online && <i className="ca-dot" aria-label="Online" />}
                        </span>
                        <span className="ca-conv-main">
                          <span className="ca-conv-row">
                            <strong dir="auto">{displayName(c)}</strong>
                            <time>{ago(c.updatedAt, nowMs)}</time>
                          </span>
                          <span className="ca-conv-row">
                            <span className="ca-conv-last" dir="auto">
                              {typing[c.id] ? <em>typing…</em> : c.last ? `${c.last.from === 'admin' ? 'You: ' : ''}${c.last.text.replace(/\s*\n\s*/g, ' · ')}` : 'Started a chat'}
                            </span>
                            {c.unread > 0 && <span className="ca-badge">{c.unread}</span>}
                          </span>
                          <span className="ca-conv-meta">
                            {isRequested(c) && <b className="is-request">To confirm: {bookingDay(c.booking!.date)}</b>}
                            {c.booking?.status === 'confirmed' && <b className="is-booked">Booked {bookingDay(c.booking.date)}</b>}
                            {[
                              (!branch && isOwner) || !branchOf(c.profile.clinic) ? branchOf(c.profile.clinic) || 'No branch' : '',
                              c.assignedTo ? staff.find((x) => x.username === c.assignedTo)?.name || c.assignedTo : '',
                              c.lang !== 'en' ? LANG_NAMES[c.lang] || c.lang : '',
                            ].filter(Boolean).join(' · ')}
                          </span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>
      </aside>

      <section className="ca-thread" aria-label="Conversation">
        {conv ? (
          <Thread
            key={conv.id}
            token={token}
            conv={conv}
            messages={threadMsgs}
            typing={!!typing[conv.id]}
            nowMs={nowMs}
            send={sendFrom}
            onBack={() => setMobileThread(false)}
            onToggleDetails={() => setShowDetails((s) => !s)}
            listHidden={listHidden}
            onToggleList={() => setListHidden((o) => !o)}
          />
        ) : (
          <div className="ca-placeholder">
            <img src="/images/icon.webp" alt="" width={56} height={56} />
            <h2>Select a conversation</h2>
            <p className="ca-muted">{totalUnread ? `${totalUnread} unread message${totalUnread === 1 ? '' : 's'} waiting.` : 'You’re all caught up.'}</p>
          </div>
        )}
      </section>

      {conv && detailsOpen && (
        <Details
          key={conv.id}
          conv={conv}
          staff={staff}
          canDelete={isOwner}
          send={sendFrom}
          messages={threadMsgs || []}
          onClose={() => setShowDetails(false)}
          contact={Object.values(contacts).find((c) => c.conversationId === conv.id) || null}
          onOpenContact={showContact}
        />
      )}

      <div className={`ca-popups${view === 'chats' ? ' in-inbox' : ''}`} role="status" aria-live="polite">
        {/* Not over the tour. In the Inbox only the newest, small: the list already shows the rest. */}
        {(tour ? [] : view === 'chats' ? popups.filter((x) => x.id !== 'inbox').slice(0, 1) : popups).map((x) => (
          <PopupCard
            key={x.id}
            popup={x}
            onClose={() => closePopup(x.id)}
            onOpen={() => {
              closePopup(x.id);
              if (x.id === 'inbox') {
                setFilter('all'); // forms and unread chats are at the top
                go('chats');
              } else openRef.current(x.id);
            }}
          />
        ))}
      </div>

      {modal && <PasswordModal token={token} reminder={modal === 'default'} onDone={() => onUser({ ...user, mustChange: false })} onClose={() => setModal(null)} />}
      {help && (
        <HelpCenter
          owner={isOwner}
          onClose={() => setHelp(false)}
          onTour={() => {
            setHelp(false);
            setMobileThread(false);
            setTour('all');
          }}
          onStaffTour={() => {
            setHelp(false);
            setTour('staff');
          }}
        />
      )}
      {tour && <Tour key={tour} only={tour} owner={isOwner} defaultPassword={!!user.mustChange} onPassword={() => {
        endTour();
        setModal('password');
      }} setDemo={setDemo} setView={setView} onClose={endTour} />}
    </div>
  );
}

// ---------------------------------------------------------------- thread
function Thread({
  token, conv, messages, typing, nowMs, send, onBack, onToggleDetails, listHidden, onToggleList,
}: {
  token: string;
  conv: Conv;
  messages: ChatMessage[] | undefined;
  typing: boolean;
  nowMs: number;
  send: (f: object) => boolean;
  onBack: () => void;
  onToggleDetails: () => void;
  listHidden: boolean;
  onToggleList: () => void;
}) {
  const [draft, setDraft] = useState('');
  const [cannedOpen, setCannedOpen] = useState(false);
  // Translator: the language staff read in (kept on this device), and the one this visitor gets replies in.
  const [readIn, setReadIn] = useState(() => readLS(READ_IN_KEY) || '');
  const [sendIn, setSendIn] = useState(() => sendInFor.get(conv.id) || '');
  const [translated, setTranslated] = useState<Record<string, string>>({});
  const [trError, setTrError] = useState('');
  const [sending, setSending] = useState(false);
  useEffect(() => {
    if (!readIn || !messages) return;
    let gone = false;
    (async () => {
      for (const m of messages) {
        const from = detectLang(m.text, conv.lang);
        if (!m.text || m.original || m.kind === 'booking_request' || from === readIn) continue;
        try {
          const text = await translate(m.text, from, readIn, token);
          if (gone) return;
          const key = `${readIn}:${m.id}`;
          setTranslated((p) => (p[key] === text ? p : { ...p, [key]: text }));
        } catch (e: any) {
          if (!gone) setTrError(e.message);
          return;
        }
      }
    })();
    return () => {
      gone = true;
    };
  }, [messages, readIn, conv.lang, token]);
  const [canned, setCanned] = useState<string[]>(DEFAULT_CANNED);
  const bodyRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const lastTyping = useRef(0);

  useEffect(() => {
    try {
      const saved = JSON.parse(readLS(CANNED_KEY) || 'null');
      if (Array.isArray(saved)) setCanned(saved); // eslint-disable-line react-hooks/set-state-in-effect
    } catch { /* keep defaults */ }
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    const el = bodyRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, typing]);

  const saveCanned = (list: string[]) => {
    setCanned(list);
    writeLS(CANNED_KEY, JSON.stringify(list));
  };

  const submit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const text = draft.trim();
    if (!text || sending) return;
    const from = detectLang(text);
    if (sendIn && from !== sendIn) {
      setSending(true);
      setTrError('');
      try {
        const out = await translate(text, from, sendIn, token);
        if (send({ type: 'message', visitorId: conv.id, text: out, original: text })) setDraft('');
      } catch (err: any) {
        setTrError(`Not sent. ${err.message}`); // the text stays in the box
      } finally {
        setSending(false);
      }
      return;
    }
    if (send({ type: 'message', visitorId: conv.id, text })) setDraft('');
  };

  const onDraft = (v: string) => {
    setDraft(v);
    const t = Date.now();
    if (v && t - lastTyping.current > 2500) {
      lastTyping.current = t;
      send({ type: 'typing', visitorId: conv.id });
    }
  };

  const lastAdminIdx = (messages || []).map((m) => m.from).lastIndexOf('admin');
  let lastDay = '';
  const lastRequestIdx = (messages || []).map((m) => m.kind).lastIndexOf('booking_request');

  return (
    <>
      <div className="ca-thread-head">
        <button type="button" className="ca-icon-btn ca-only-sm" onClick={onBack} aria-label="Back to conversations">{Icon.back}</button>
        <button type="button" className="ca-icon-btn ca-hide-sm" onClick={onToggleList} aria-pressed={listHidden} aria-label={listHidden ? 'Show the chat list' : 'Hide the chat list'} title={listHidden ? 'Show the chat list' : 'Hide the chat list'}>{Icon.panel}</button>
        <span className="ca-avatar">
          {initials(displayName(conv))}
          {conv.online && <i className="ca-dot" />}
        </span>
        <div className="ca-thread-title">
          <strong dir="auto">{displayName(conv)}</strong>
          <span className="ca-muted">
            {conv.online ? 'Online now' : `Last seen ${ago(conv.lastSeen, nowMs)} ago`.replace('now ago', 'just now')}
            {conv.page && <> · on <a href={conv.page} target="_blank" rel="noreferrer">{conv.page}</a></>}
          </span>
        </div>
        <div className="ca-thread-actions">
          {conv.profile.phone && <a className="ca-icon-btn" href={`tel:${conv.profile.phone}`} aria-label="Call">{Icon.phone}</a>}
          {conv.profile.phone && <a className="ca-icon-btn ca-wa" href={waLink(conv.profile.phone)} target="_blank" rel="noreferrer" aria-label="WhatsApp">{Icon.wa}</a>}
          <button type="button" className="ca-btn ca-btn-ghost ca-btn-sm" onClick={() => send({ type: 'status', visitorId: conv.id, status: conv.status === 'open' ? 'closed' : 'open' })}>
            {conv.status === 'open' ? 'Close chat' : 'Reopen'}
          </button>
          <button type="button" className="ca-icon-btn ca-details-btn" onClick={onToggleDetails} aria-label="Visitor details">{Icon.info}</button>
        </div>
      </div>

      <div className="ca-translate">
        <span className="ca-translate-icon" aria-hidden="true">{Icon.translate}</span>
        <div>
          <span id="tr-read">Show messages in</span>
          <Select value={readIn} onChange={(v) => { setTrError(''); setReadIn(v); writeLS(READ_IN_KEY, v || null); }} aria-labelledby="tr-read" options={[{ value: '', label: 'Original' }, ...TRANSLATE_LANGS]} />
        </div>
        <div>
          <span id="tr-send">Send my replies in</span>
          <Select value={sendIn} onChange={(v) => { setTrError(''); setSendIn(v); sendInFor.set(conv.id, v); }} aria-labelledby="tr-send" options={[{ value: '', label: 'As I type' }, ...TRANSLATE_LANGS]} />
        </div>
        {trError && <p className="ca-error" role="alert">{trError}</p>}
      </div>

      <div className="ca-messages" ref={bodyRef} aria-live="polite">
        {!messages && <div className="ca-splash"><span className="ca-spinner" aria-label="Loading messages" /></div>}
        {messages && messages.length === 0 && <p className="ca-empty">This visitor is waiting. Say hello.</p>}
        {messages?.map((m, i) => {
          const day = new Date(m.at).toDateString();
          const showDay = day !== lastDay;
          lastDay = day;
          const seen = i === lastAdminIdx && conv.visitorReadAt && conv.visitorReadAt >= m.at;
          return (
            <div key={m.id} className="ca-msg-wrap">
              {showDay && <div className="ca-day"><span>{dayLabel(m.at)}</span></div>}
              <div className={`ca-msg is-${m.from}${m.kind === 'booking_confirmed' ? ' is-confirmed' : ''}${m.kind === 'booking_cancelled' ? ' is-cancelled' : ''}`}>
                {m.from !== 'visitor' && <span className="ca-msg-who">{m.from === 'bot' ? 'Assistant' : m.by || 'Team'}</span>}
                {m.kind === 'booking_request' && m.booking ? (
                  <BookingCard conv={conv} send={send} request={m.booking} details={m.details} latest={i === lastRequestIdx} />
                ) : (
                  <p dir="auto">
                    {(readIn && translated[`${readIn}:${m.id}`]) || m.text}
                    {readIn && translated[`${readIn}:${m.id}`] && <small className="ca-original" dir="auto">Original: {m.text}</small>}
                    {m.original && <small className="ca-original" dir="auto">Typed as: {m.original}</small>}
                  </p>
                )}
                <span className="ca-msg-meta">
                  {clock(m.at)}
                  {m.from === 'admin' && <span className={`ca-seen${seen ? ' is-seen' : ''}`} title={seen ? 'Seen' : 'Sent'}>{Icon.check}</span>}
                </span>
              </div>
            </div>
          );
        })}
        {typing && (
          <div className="ca-msg is-visitor is-typing" aria-label="Visitor is typing">
            <span /><span /><span />
          </div>
        )}
      </div>

      <form className="ca-compose" onSubmit={submit}>
        {cannedOpen && (
          <div className="ca-canned">
            <div className="ca-canned-head">
              <strong>Quick replies</strong>
              <button type="button" className="ca-icon-btn" onClick={() => setCannedOpen(false)} aria-label="Close quick replies">{Icon.close}</button>
            </div>
            <ul>
              {canned.map((c, i) => (
                <li key={`${i}-${c.slice(0, 12)}`}>
                  <button type="button" className="ca-canned-use" onClick={() => { setDraft(c); setCannedOpen(false); inputRef.current?.focus(); }}>{c}</button>
                  <button type="button" className="ca-icon-btn" aria-label="Remove quick reply" onClick={() => saveCanned(canned.filter((_, j) => j !== i))}>{Icon.close}</button>
                </li>
              ))}
            </ul>
            <button type="button" className="ca-btn ca-btn-ghost ca-btn-sm" disabled={!draft.trim() || canned.includes(draft.trim())} onClick={() => saveCanned([...canned, draft.trim()])}>
              Save current text as a quick reply
            </button>
          </div>
        )}
        <button type="button" className={`ca-icon-btn${cannedOpen ? ' is-on' : ''}`} onClick={() => setCannedOpen((o) => !o)} aria-label="Quick replies" title="Quick replies">{Icon.bolt}</button>
        <textarea
          ref={inputRef}
          rows={1}
          value={draft}
          dir="auto"
          maxLength={2000}
          placeholder={conv.status === 'closed' ? 'Chat is closed. Sending a reply reopens it.' : sendIn ? `Type in your language. It is sent in ${langName(sendIn)}.` : 'Type a reply. Enter to send, Shift+Enter for a new line'}
          onChange={(e) => onDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              submit();
            }
          }}
        />
        <button type="submit" className="ca-send" disabled={!draft.trim() || sending} aria-label="Send">{Icon.send}</button>
      </form>
    </>
  );
}

// ---------------------------------------------------------------- details
function Details({
  conv, staff, canDelete, send, messages, onClose, contact, onOpenContact,
}: {
  conv: Conv;
  staff: Staff[];
  canDelete: boolean;
  send: (f: object) => boolean;
  messages: ChatMessage[];
  onClose: () => void;
  contact: Contact | null;
  onOpenContact: (id: string) => void;
}) {
  const [edit, setEdit] = useState(false);
  const [profile, setProfile] = useState<ChatProfile>(conv.profile);
  const [notes, setNotes] = useState(conv.notes || '');
  const [notesSaved, setNotesSaved] = useState(true);

  const saveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    send({ type: 'profile', visitorId: conv.id, profile });
    setEdit(false);
  };
  const saveNotes = () => {
    if (notesSaved) return;
    send({ type: 'notes', visitorId: conv.id, notes });
    setNotesSaved(true);
  };
  const transcript = () => {
    const head = [
      `Noor Alzahra chat transcript`,
      `Visitor: ${conv.profile.name || '—'} | Phone: ${conv.profile.phone || '—'} | Email: ${conv.profile.email || '—'} | Clinic: ${conv.profile.clinic || '—'}`,
      `Started: ${fullDate(conv.createdAt)}`,
      '',
    ];
    const lines = messages.map((m) => `[${fullDate(m.at)}] ${m.from === 'visitor' ? conv.profile.name || 'Visitor' : m.from === 'bot' ? 'Assistant' : m.by || 'Team'}: ${m.text}`);
    download(`chat-${(conv.profile.name || conv.id).replace(/\s+/g, '-')}.txt`, [...head, ...lines].join('\n'));
  };
  const remove = () => {
    if (window.confirm(`Delete this conversation with ${displayName(conv)}? This can’t be undone.`)) send({ type: 'delete', visitorId: conv.id });
  };

  const assignOptions = [{ value: '', label: 'Unassigned' }, ...staff.map((s) => ({ value: s.username, label: s.name, hint: s.username }))];

  return (
    <aside className="ca-details" aria-label="Visitor details">
      <div className="ca-details-head">
        <strong>Visitor details</strong>
        <button type="button" className="ca-icon-btn" onClick={onClose} aria-label="Hide details">{Icon.close}</button>
      </div>

      <div className="ca-card">
        <div className="ca-card-head">
          <span className="ca-avatar ca-avatar-lg">{initials(displayName(conv))}</span>
          <div>
            <strong dir="auto">{conv.profile.name || 'No name given'}</strong>
            <span className={`ca-pill${conv.online ? ' is-on' : ''}`}>{conv.online ? 'Online' : 'Offline'}</span>
          </div>
        </div>
        {edit ? (
          <form className="ca-form" onSubmit={saveProfile}>
            {(['name', 'phone', 'email'] as const).map((k) => (
              <label key={k} className="ca-field">
                <span>{k[0].toUpperCase() + k.slice(1)}</span>
                <input value={profile[k]} onChange={(e) => setProfile((p) => ({ ...p, [k]: e.target.value }))} dir={k === 'name' ? 'auto' : 'ltr'} />
              </label>
            ))}
            <div className="ca-field">
              <span id="details-branch">Branch</span>
              <Select value={branchOf(profile.clinic)} onChange={(v) => setProfile((p) => ({ ...p, clinic: v }))} options={[{ value: '', label: 'Not set' }, ...BRANCHES]} aria-labelledby="details-branch" />
            </div>
            <div className="ca-row">
              <button type="submit" className="ca-btn ca-btn-primary ca-btn-sm">Save</button>
              <button type="button" className="ca-btn ca-btn-ghost ca-btn-sm" onClick={() => { setProfile(conv.profile); setEdit(false); }}>Cancel</button>
            </div>
          </form>
        ) : (
          <>
            <dl className="ca-dl">
              <dt>Phone</dt><dd dir="ltr">{conv.profile.phone || '—'}</dd>
              <dt>Email</dt><dd>{conv.profile.email || '—'}</dd>
              <dt>Branch</dt><dd>{conv.profile.clinic || 'Not set'}</dd>
            </dl>
            <div className="ca-contact">
              {conv.profile.phone && <a className="ca-btn ca-btn-ghost ca-btn-sm" href={`tel:${conv.profile.phone}`}>{Icon.phone} Call</a>}
              {conv.profile.phone && <a className="ca-btn ca-btn-ghost ca-btn-sm" href={waLink(conv.profile.phone)} target="_blank" rel="noreferrer">{Icon.wa} WhatsApp</a>}
              {conv.profile.email && <a className="ca-btn ca-btn-ghost ca-btn-sm" href={`mailto:${conv.profile.email}`}>{Icon.mail} Email</a>}
            </div>
            <button type="button" className="ca-link" onClick={() => { setProfile(conv.profile); setEdit(true); }}>Edit details</button>
          </>
        )}
      </div>

      <div className="ca-card">
        {contact && (
          <>
            <span className="ca-label">Customer</span>
            <div className="ca-row">
              <span className={`ca-status is-${contact.status}`}>{statusLabel(contact.status)}</span>
              {contact.followUpAt && <span className="ca-muted ca-small">Follow up {contact.followUpAt}</span>}
              <button type="button" className="ca-link" onClick={() => onOpenContact(contact.id)}>Open customer</button>
            </div>
          </>
        )}
        {conv.booking && (
          <>
            <span className="ca-label">Appointment</span>
            <BookingCard conv={conv} send={send} request={conv.booking} latest compact />
          </>
        )}
        <span className="ca-label" id={`assign-${conv.id}`}>Assigned to</span>
        <Select
          value={conv.assignedTo || ''}
          onChange={(v) => send({ type: 'assign', visitorId: conv.id, username: v || null })}
          options={assignOptions}
          aria-labelledby={`assign-${conv.id}`}
        />
        <span className="ca-label">Status</span>
        <div className="ca-row">
          <span className={`ca-pill${conv.status === 'open' ? ' is-on' : ''}`}>{conv.status === 'open' ? 'Open' : 'Closed'}</span>
          <button type="button" className="ca-link" onClick={() => send({ type: 'status', visitorId: conv.id, status: conv.status === 'open' ? 'closed' : 'open' })}>
            {conv.status === 'open' ? 'Close chat' : 'Reopen chat'}
          </button>
        </div>
      </div>

      <div className="ca-card">
        <label className="ca-field">
          <span>Internal notes <small className="ca-muted">(staff only{notesSaved ? '' : ', unsaved'})</small></span>
          <textarea rows={4} value={notes} onChange={(e) => { setNotes(e.target.value); setNotesSaved(false); }} onBlur={saveNotes} placeholder="e.g. Prefers evening appointments" />
        </label>
        {!notesSaved && <button type="button" className="ca-btn ca-btn-primary ca-btn-sm" onClick={saveNotes}>Save notes</button>}
      </div>

      <div className="ca-card">
        <dl className="ca-dl">
          <dt>Language</dt><dd>{LANG_NAMES[conv.lang] || conv.lang}</dd>
          <dt>Current page</dt><dd>{conv.page ? <a href={`${SITE_URL}${conv.page}`} target="_blank" rel="noreferrer">{conv.page}</a> : '—'}</dd>
          <dt>Device</dt><dd>{device(conv.userAgent)}</dd>
          <dt>First contact</dt><dd>{fullDate(conv.createdAt)}</dd>
          <dt>Last seen</dt><dd>{conv.online ? 'Now' : fullDate(conv.lastSeen)}</dd>
          <dt>Messages</dt><dd>{conv.messageCount}</dd>
        </dl>
      </div>

      <div className="ca-row ca-details-foot">
        <button type="button" className="ca-btn ca-btn-ghost ca-btn-sm" onClick={transcript} disabled={!messages.length}>Download transcript</button>
        {canDelete && <button type="button" className="ca-btn ca-btn-danger ca-btn-sm" onClick={remove}>Delete</button>}
      </div>
    </aside>
  );
}

// ---------------------------------------------------------------- appointments
/**
 * A visitor's appointment request, with Confirm / Change time while it is still open.
 * Confirming sends the visitor a confirmation in their language and marks the CRM contact as Booked.
 */
function BookingCard({
  conv, send, request, details, latest, compact,
}: {
  conv: Conv;
  /** Everything from the full form, when the request came from it. */
  details?: ChatMessage['details'];
  send: (f: object) => boolean;
  request: Booking;
  latest: boolean;
  compact?: boolean;
}) {
  const [dialog, setDialog] = useState<null | 'change' | 'cancel'>(null);
  const b = latest ? conv.booking : undefined;
  const state = b?.status; // only the newest request can still be acted on
  const shown = b && state !== 'requested' ? b : request;
  // A time picked in the chat itself comes without details: show what they told us at the start.
  const info = details || { ...conv.profile, message: '' };
  const [sent, setSent] = useState(false); // shows at once that the click worked, while the server answers
  const confirm = (x: Booking) => {
    if (sent || !send({ type: 'confirm_booking', visitorId: conv.id, ...x })) return false;
    setSent(true);
    setTimeout(() => setSent(false), 8000);
    return true;
  };

  return (
    <div className={`ca-book${compact ? ' is-compact' : ''}${state === 'confirmed' ? ' is-confirmed' : ''}${state === 'cancelled' ? ' is-cancelled' : ''}`}>
      {!compact && <span className="ca-book-title">📅 Appointment request</span>}
      <strong className="ca-book-when">{bookingWhen(shown)}</strong>
      {compact && shown.service && <span className="ca-book-service">{shown.service}</span>}
      {!compact && (
        <dl className="ca-dl ca-book-details">
          <dt>Treatment</dt><dd dir="auto">{shown.service || 'Not chosen'}</dd>
          <dt>Name</dt><dd dir="auto">{info.name || 'Not given'}</dd>
          <dt>Phone</dt><dd>{info.phone ? <a href={`tel:${info.phone}`} dir="ltr">{info.phone}</a> : 'Not given'}</dd>
          <dt>Email</dt><dd>{info.email ? <a href={`mailto:${info.email}`}>{info.email}</a> : 'Not given'}</dd>
          <dt>Branch</dt><dd>{info.clinic || 'No branch yet'}</dd>
          {info.message && <><dt>Message</dt><dd dir="auto">{info.message}</dd></>}
        </dl>
      )}

      {state === 'requested' && (
        <div className="ca-book-actions">
          <button type="button" className="ca-btn ca-btn-primary ca-btn-sm" disabled={sent} onClick={() => confirm(request)}>{sent ? 'Confirming…' : 'Confirm'}</button>
          <button type="button" className="ca-btn ca-btn-ghost ca-btn-sm" onClick={() => setDialog('change')}>Change time</button>
          <button type="button" className="ca-btn ca-btn-danger ca-btn-sm" onClick={() => setDialog('cancel')}>Cancel</button>
        </div>
      )}
      {state === 'confirmed' && b && (
        <>
          <span className="ca-book-done">✓ Confirmed{b.confirmedBy ? ` by ${b.confirmedBy}` : ''}</span>
          <div className="ca-book-links">
            <button type="button" className="ca-link" onClick={() => setDialog('change')}>Change time</button>
            <button type="button" className="ca-link is-danger" onClick={() => setDialog('cancel')}>Cancel appointment</button>
          </div>
        </>
      )}
      {state === 'cancelled' && b && (
        <span className="ca-book-cancelled">
          ✕ Cancelled{b.cancelledBy ? ` by ${b.cancelledBy}` : ''}
          {b.reason && <small>{b.reason}</small>}
        </span>
      )}
      {!latest && <span className="ca-muted ca-small">Earlier request</span>}

      {dialog === 'change' && (
        <BookingModal
          initial={shown}
          onClose={() => setDialog(null)}
          onConfirm={(x) => {
            if (confirm(x)) setDialog(null);
          }}
        />
      )}
      {dialog === 'cancel' && (
        <CancelBookingModal
          booking={shown}
          confirmed={state === 'confirmed'}
          onClose={() => setDialog(null)}
          onCancel={(reason, offerNew) => {
            if (send({ type: 'cancel_booking', visitorId: conv.id, reason, offerNew })) setDialog(null);
          }}
        />
      )}
    </div>
  );
}

function CancelBookingModal({
  booking, confirmed, onClose, onCancel,
}: {
  booking: Booking;
  confirmed: boolean;
  onClose: () => void;
  onCancel: (reason: string, offerNew: boolean) => void;
}) {
  const [reason, setReason] = useState('');
  const [offerNew, setOfferNew] = useState(true);
  return (
    <Modal title={confirmed ? 'Cancel this appointment?' : 'Decline this request?'} onClose={onClose}>
      <form
        className="ca-form"
        onSubmit={(e) => {
          e.preventDefault();
          onCancel(reason.trim(), offerNew);
        }}
      >
        <p className="ca-book-modal-when"><strong>{bookingWhen(booking)}</strong>{booking.service ? ` · ${booking.service}` : ''}</p>
        <label className="ca-field">
          <span>Reason (optional, the visitor will see it)</span>
          <textarea rows={2} value={reason} onChange={(e) => setReason(e.target.value)} maxLength={300} placeholder="e.g. The doctor is away that day" autoFocus />
        </label>
        <label className="ca-check">
          <input type="checkbox" checked={offerNew} onChange={(e) => setOfferNew(e.target.checked)} />
          <span>Offer the visitor a new time (shows them the day and time picker again)</span>
        </label>
        <p className="ca-muted ca-small">The visitor is told in their language. In the CRM the appointment is cleared{confirmed ? ' and the contact goes back to Contacted' : ''}.</p>
        <div className="ca-modal-actions">
          <button type="button" className="ca-btn ca-btn-ghost" onClick={onClose}>Keep it</button>
          <button type="submit" className="ca-btn ca-btn-danger">{confirmed ? 'Cancel appointment' : 'Decline request'}</button>
        </div>
      </form>
    </Modal>
  );
}

function BookingModal({ initial, onClose, onConfirm }: { initial: Booking; onClose: () => void; onConfirm: (b: Booking) => void }) {
  const today = dubaiToday();
  const [date, setDate] = useState(initial.date < today ? today : initial.date);
  const [time, setTime] = useState(initial.time);
  const [service, setService] = useState(initial.service || '');
  return (
    <Modal title="Confirm a time" onClose={onClose}>
      <form
        className="ca-form"
        onSubmit={(e) => {
          e.preventDefault();
          onConfirm({ date, time, service: service.trim() });
        }}
      >
        <div className="ca-grid2">
          <label className="ca-field">
            <span>Day</span>
            <input type="date" value={date} min={today} onChange={(e) => setDate(e.target.value)} required />
          </label>
          <div className="ca-field">
            <span id="book-time">Time</span>
            <Select value={time} onChange={setTime} options={SLOTS.map((t) => ({ value: t, label: slotLabel(t) }))} aria-labelledby="book-time" />
          </div>
        </div>
        <label className="ca-field">
          <span>Treatment (optional)</span>
          <input value={service} onChange={(e) => setService(e.target.value)} maxLength={80} placeholder="e.g. Teeth whitening" />
        </label>
        <p className="ca-muted ca-small">The visitor gets a confirmation for {date ? bookingWhen({ date, time }) : '…'} in their language, and the contact is marked as Booked.</p>
        <div className="ca-modal-actions">
          <button type="button" className="ca-btn ca-btn-ghost" onClick={onClose}>Cancel</button>
          <button type="submit" className="ca-btn ca-btn-primary" disabled={!date || !time}>Confirm appointment</button>
        </div>
      </form>
    </Modal>
  );
}

// ---------------------------------------------------------------- modals
const ROLE_OPTIONS = [...JOBS, { value: 'owner', label: 'Admin', hint: 'All branches, and manages staff' }];

/** Short, readable name of a branch for usernames and default passwords: "Deira", "Ghubaiba", "DIC". */
function branchShort(branch?: string) {
  const id = clinicsData.find((c) => c.area.en === branch)?.id;
  if (!id) return 'Noor';
  const word = id.replace(/^al-/, '');
  return word.length <= 3 ? word.toUpperCase() : word[0].toUpperCase() + word.slice(1);
}
/** First password of every new or reset account. Easy to pass on, so the console keeps asking them to change it. */
const DEFAULT_PASSWORD = 'password123';
/** Random alternative, e.g. "Deira@k7pm4x", for the Generate button and for owner accounts. */
function makePassword(branch?: string) {
  const chars = 'abcdefghjkmnpqrstuvwxyz23456789';
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  return `${branchShort(branch)}@${Array.from(bytes, (b) => chars[b % chars.length]).join('')}`;
}

type StaffDialog =
  | { kind: 'add' }
  | { kind: 'edit'; staff: Staff }
  | { kind: 'password'; staff: Staff }
  | { kind: 'delete'; staff: Staff };

/** Staff page: who is on the team, their workload, and (for owners) account management. */
function StaffView({
  token, me, staff, maxStaff, online, convs, contacts, nowMs, reload, onShowChats, onChangePassword, demo, onShowHow, renderDashboard,
}: {
  token: string;
  me: Staff;
  staff: Staff[];
  maxStaff: number;
  online: { username: string }[];
  convs: Record<string, Conv>;
  contacts: Record<string, Contact>;
  nowMs: number;
  reload: () => void;
  onShowChats: () => void;
  onChangePassword: () => void;
  /** The tour is showing how to add someone: the form is open with example values. */
  demo: boolean;
  onShowHow: () => void;
  /** What this person sees on their own dashboard (owners only). */
  renderDashboard: (s: Staff, head: React.ReactNode, extra: React.ReactNode) => React.ReactNode;
}) {
  const isOwner = me.role === 'owner';
  // Every account except the main admin counts as a staff seat.
  const used = Math.max(0, staff.length - 1);
  const full = used >= maxStaff;
  const onlineSet = new Set(online.map((o) => o.username));
  const today = new Date(nowMs).toISOString().slice(0, 10);
  const [dialog, setDialog] = useState<StaffDialog | null>(null);
  const [notice, setNotice] = useState('');
  const [openUser, setOpenUser] = useState('');
  const opened = isOwner && !demo ? staff.find((s) => s.username === openUser) : undefined;

  const stats = (username: string) => {
    const mine = Object.values(convs).filter((c) => c.assignedTo === username);
    const owned = Object.values(contacts).filter((c) => c.owner === username);
    return {
      open: mine.filter((c) => c.status === 'open').length,
      chats: mine.length,
      contacts: owned.length,
      due: owned.filter((c) => c.followUpAt && c.followUpAt.slice(0, 10) <= today && c.status !== 'lost' && c.status !== 'visited').length,
    };
  };

  const done = (msg: string) => {
    setDialog(null);
    setNotice(msg);
    reload();
  };

  const seen = (s: Staff) => {
    const isOnline = onlineSet.has(s.username);
    return (
      <p className={`ca-team-seen${isOnline ? ' is-online' : ''}`}>
        {isOnline ? 'Online now' : s.lastLoginAt ? `Last signed in ${fullDate(s.lastLoginAt)}` : 'Has not signed in yet'}
        {s.mustChange && <span className="ca-tag ca-tag-book">Default password</span>}
      </p>
    );
  };
  const numbers = (s: Staff) => {
    const st = stats(s.username);
    return (
      <dl className="ca-team-stats">
        <div><dt>Open chats</dt><dd>{st.open}</dd></div>
        <div><dt>All chats</dt><dd>{st.chats}</dd></div>
        <div><dt>Customers</dt><dd>{st.contacts}</dd></div>
        <div className={st.due ? 'is-due' : ''}><dt>Follow-ups due</dt><dd>{st.due}</dd></div>
      </dl>
    );
  };
  const manage = (s: Staff) => {
    const isMe = s.username === me.username;
    return (
      <>
        {isMe && <button type="button" className="ca-btn ca-btn-ghost ca-btn-sm" onClick={onChangePassword}>Change my password</button>}
        {isOwner && <button type="button" className="ca-btn ca-btn-ghost ca-btn-sm" onClick={() => setDialog({ kind: 'edit', staff: s })}>Edit</button>}
        {isOwner && !isMe && <button type="button" className="ca-btn ca-btn-ghost ca-btn-sm" onClick={() => setDialog({ kind: 'password', staff: s })}>Reset password</button>}
        {isOwner && !isMe && <button type="button" className="ca-btn ca-btn-danger ca-btn-sm" onClick={() => setDialog({ kind: 'delete', staff: s })}>Delete</button>}
      </>
    );
  };
  const dialogs = (
    <>
      {dialog?.kind === 'add' && <StaffForm token={token} taken={staff.map((s) => s.username)} onClose={() => setDialog(null)} onDone={done} />}
      {dialog?.kind === 'edit' && <StaffForm token={token} staff={dialog.staff} me={me} onClose={() => setDialog(null)} onDone={done} />}
      {dialog?.kind === 'password' && <ResetPassword token={token} staff={dialog.staff} onClose={() => setDialog(null)} onDone={done} />}
      {dialog?.kind === 'delete' && <DeleteStaff token={token} staff={dialog.staff} onClose={() => setDialog(null)} onDone={done} />}
    </>
  );

  if (opened) {
    return (
      <>
        {renderDashboard(
          opened,
          <div className="ca-person">
            <button type="button" className="ca-link" onClick={() => setOpenUser('')}>← All staff</button>
            <div className="ca-team-top">
              <span className="ca-avatar ca-avatar-lg">{initials(opened.name)}</span>
              <div className="ca-team-who">
                <h1>{opened.name}</h1>
                <span className="ca-muted">{opened.username}</span>
                <span className="ca-team-branch">{roleLabel(opened)} · {opened.role === 'owner' ? 'All branches' : branchLabel(opened.branch)}</span>
              </div>
            </div>
            {seen(opened)}
          </div>,
          <div className="ca-person-more">
            {notice && <p className="ca-ok" role="status">{notice}</p>}
            <div className="ca-team-actions">{manage(opened)}</div>
            <div className="ca-panel">
              <div className="ca-panel-head"><h2>Assigned to {opened.name}</h2></div>
              {numbers(opened)}
            </div>
            <p className="ca-muted">Below is what {opened.name} sees: {opened.role === 'owner' || !opened.branch ? 'every branch' : `the ${opened.branch} branch`}{opened.role === 'owner' || !opened.branch ? '' : ', plus anything assigned to them by name'}.</p>
          </div>,
        )}
        {dialogs}
      </>
    );
  }

  return (
    <section className="ca-crm ca-team">
      <div className="ca-crm-main">
        <div className="ca-crm-head">
          <div>
            <h1>Staff</h1>
            <p className="ca-muted">{onlineSet.size} online now · {staff.length} {staff.length === 1 ? 'account' : 'accounts'}</p>
          </div>
          {isOwner && (
            <div className="ca-row">
            <button type="button" className="ca-btn ca-btn-ghost" onClick={onShowHow}>Show me how</button>
            <button type="button" className="ca-btn ca-btn-primary ca-add-btn" onClick={() => setDialog({ kind: 'add' })} disabled={full} title={full ? 'All staff places are in use' : undefined}>
              Add staff
            </button>
            </div>
          )}
        </div>

        <div className="ca-seats" aria-label={`${used} of ${maxStaff} staff accounts used`}>
          <div className="ca-seats-text">
            <strong>Staff places</strong>
            <span>{used} of {maxStaff} used{full ? ' · delete an account to add someone new' : ` · ${maxStaff - used} left`}</span>
          </div>
          <div className="ca-seats-bar" aria-hidden="true">
            {Array.from({ length: maxStaff }, (_, i) => <span key={i} className={i < used ? 'is-used' : ''} />)}
          </div>
        </div>

        {notice && <p className="ca-ok" role="status">{notice}</p>}

        <ul className="ca-team-grid">
          {staff.map((s) => {
            const isOnline = onlineSet.has(s.username);
            const isMe = s.username === me.username;
            return (
              <li key={s.username} className={`ca-team-card${isOwner ? ' is-link' : ''}`}>
                <div className="ca-team-top">
                  <span className="ca-avatar ca-avatar-lg">
                    {initials(s.name)}
                    {isOnline && <i className="ca-dot" aria-label="Online" />}
                  </span>
                  <div className="ca-team-who">
                    <strong>{isOwner ? <button type="button" onClick={() => { setNotice(''); setOpenUser(s.username); }}>{s.name}</button> : s.name}{isMe && <small className="ca-muted"> (you)</small>}</strong>
                    <span className="ca-muted">{s.username}</span>
                    <span className="ca-team-branch">{s.role === 'owner' ? 'All branches' : branchLabel(s.branch)}</span>
                  </div>
                  <span className={`ca-tag ${s.role === 'owner' ? '' : 'ca-tag-soft'}`}>{roleLabel(s)}</span>
                </div>
                {seen(s)}
                {numbers(s)}
                <div className="ca-team-actions">
                  {isOwner && <button type="button" className="ca-btn ca-btn-primary ca-btn-sm" onClick={() => { setNotice(''); setOpenUser(s.username); }}>View dashboard</button>}
                  {stats(s.username).open > 0 && !isOwner && <button type="button" className="ca-btn ca-btn-ghost ca-btn-sm" onClick={onShowChats}>View chats</button>}
                  {manage(s)}
                </div>
              </li>
            );
          })}
          {isOwner && !full && (
            <li className="ca-team-card is-free">
              <button type="button" onClick={() => setDialog({ kind: 'add' })}>
                <span aria-hidden="true">+</span>
                Add staff
              </button>
            </li>
          )}
        </ul>
        {!isOwner && <p className="ca-muted ca-team-note">Only the admin can add or change staff accounts.</p>}
      </div>

      {demo && <StaffForm token={token} demo taken={staff.map((s) => s.username)} onClose={() => {}} onDone={() => {}} />}
      {dialogs}
    </section>
  );
}

function useBusy() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    setError('');
    try {
      await fn();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };
  return { busy, error, setError, run };
}

/** Add a staff account for a branch, or edit name, branch and role of an existing one. */
function StaffForm({ token, staff, me, taken = [], demo, onClose, onDone }: { demo?: boolean; token: string; staff?: Staff; me?: Staff; taken?: string[]; onClose: () => void; onDone: (msg: string) => void }) {
  const editing = !!staff;
  const suggest = (branch: string) => ({ branch, name: `${branchShort(branch)} reception`, password: DEFAULT_PASSWORD });
  const [form, setForm] = useState(() => ({
    username: staff?.username || '', name: staff?.name || '', password: DEFAULT_PASSWORD, role: staff?.role || 'agent', job: staff ? staff.job || '' : 'receptionist', branch: staff?.branch || '',
    ...(demo ? { ...suggest(BRANCHES[0].value), username: 'name@example.com' } : {}),
  }));
  // Choosing the branch fills in the rest; anything can still be changed by hand.
  const pickBranch = (branch: string) => setForm((p) => ({ ...p, ...(editing ? { branch } : suggest(branch)) }));
  const { busy, error, setError, run } = useBusy();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (demo) return;
    if (!editing && form.role === 'agent' && !form.branch) return setError('Choose the branch this person works for.');
    if (!editing && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.username.trim())) return setError('Enter their email address. They sign in with it.');
    if (!editing && taken.includes(form.username.trim())) return setError('That email address already has an account.');
    if (!editing && form.password.length < 8) return setError('Use at least 8 characters for the password.');
    run(async () => {
      if (editing) {
        await api(`/api/admin/admins/${encodeURIComponent(staff.username)}`, token, { method: 'PATCH', body: JSON.stringify({ name: form.name, role: form.role, job: form.job, branch: form.branch }) });
        onDone(`Saved changes for ${form.name || staff.username}.`);
      } else {
        await api('/api/admin/admins', token, { method: 'POST', body: JSON.stringify(form) });
        onDone(`Account created. Email: ${form.username.trim()} · Default password: ${form.password} (share both; they are asked to change the password after signing in).`);
      }
    });
  };

  return (
    <Modal title={editing ? `Edit ${staff.name}` : 'Add a staff account'} onClose={onClose}>
      <form className="ca-form" onSubmit={submit} onInput={() => setError('')} noValidate>
        <div className="ca-field ca-sf-branch">
          <span id="staff-branch">Branch</span>
          <Select value={form.branch} onChange={pickBranch} placeholder="Choose a branch" options={editing ? [{ value: '', label: 'All branches' }, ...BRANCHES] : BRANCHES} aria-labelledby="staff-branch" />
        </div>
        <div className="ca-grid2 ca-sf-login">
          <label className="ca-field">
            <span>Display name</span>
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Reception desk" maxLength={60} />
          </label>
          <label className="ca-field">
            <span>Email (used to sign in)</span>
            <input type="email" inputMode="email" autoComplete="off" required={!editing} value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value.toLowerCase() })} autoCapitalize="none" spellCheck={false} placeholder="name@example.com" disabled={editing} maxLength={64} />
          </label>
          {!editing && (
            <label className="ca-field">
              <span>Default password</span>
              <span className="ca-pw-row">
                <input type="text" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} autoComplete="new-password" spellCheck={false} />
                <button type="button" className="ca-btn ca-btn-ghost ca-btn-sm" onClick={() => setForm({ ...form, password: makePassword(form.branch) })}>Generate</button>
              </span>
            </label>
          )}
          <div className="ca-field">
            <span id="staff-role">Role</span>
            <Select
              value={form.role === 'owner' ? 'owner' : form.job}
              placeholder="Choose a role"
              options={ROLE_OPTIONS}
              onChange={(v) => setForm({ ...form, role: v === 'owner' ? 'owner' : 'agent', job: v === 'owner' ? '' : v, password: v === 'owner' && form.password === DEFAULT_PASSWORD ? makePassword() : form.password })}
              aria-labelledby="staff-role"
              disabled={editing && staff.username === me?.username}
            />
          </div>
        </div>
        {error && <p className="ca-error" role="alert">{error}</p>}
        <div className="ca-modal-actions">
          <button type="button" className="ca-btn ca-btn-ghost" onClick={onClose}>Cancel</button>
          <button type="submit" className="ca-btn ca-btn-primary ca-sf-save" disabled={busy}>{busy ? 'Saving…' : editing ? 'Save changes' : 'Create account'}</button>
        </div>
      </form>
    </Modal>
  );
}

function ResetPassword({ token, staff, onClose, onDone }: { token: string; staff: Staff; onClose: () => void; onDone: (msg: string) => void }) {
  const [pw, setPw] = useState(() => (staff.role === 'owner' ? makePassword() : DEFAULT_PASSWORD));
  const { busy, error, setError, run } = useBusy();
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pw.length < 8) return setError('Use at least 8 characters for the password.');
    run(async () => {
      await api(`/api/admin/admins/${encodeURIComponent(staff.username)}`, token, { method: 'PATCH', body: JSON.stringify({ password: pw }) });
      onDone(`New password for ${staff.name}: ${pw}  (they have been signed out).`);
    });
  };
  return (
    <Modal title={`Reset password for ${staff.name}`} onClose={onClose}>
      <form className="ca-form" onSubmit={submit}>
        <label className="ca-field">
          <span>New default password</span>
          <span className="ca-pw-row">
            <input type="text" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="new-password" spellCheck={false} autoFocus />
            <button type="button" className="ca-btn ca-btn-ghost ca-btn-sm" onClick={() => setPw(makePassword(staff.branch))}>Generate</button>
          </span>
        </label>
        <p className="ca-muted">They will be signed out. They sign in with this password and are asked to change it.</p>
        {error && <p className="ca-error" role="alert">{error}</p>}
        <div className="ca-modal-actions">
          <button type="button" className="ca-btn ca-btn-ghost" onClick={onClose}>Cancel</button>
          <button type="submit" className="ca-btn ca-btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Set password'}</button>
        </div>
      </form>
    </Modal>
  );
}

function DeleteStaff({ token, staff, onClose, onDone }: { token: string; staff: Staff; onClose: () => void; onDone: (msg: string) => void }) {
  const { busy, error, run } = useBusy();
  return (
    <Modal title={`Delete ${staff.name}?`} onClose={onClose}>
      <p>The account <strong>{staff.username}</strong> will be removed and signed out. Their chats and contacts stay, but will no longer be assigned to anyone who can sign in.</p>
      {error && <p className="ca-error" role="alert">{error}</p>}
      <div className="ca-modal-actions">
        <button type="button" className="ca-btn ca-btn-ghost" onClick={onClose}>Cancel</button>
        <button
          type="button"
          className="ca-btn ca-btn-danger"
          disabled={busy}
          onClick={() => run(async () => {
            await api(`/api/admin/admins/${encodeURIComponent(staff.username)}`, token, { method: 'DELETE' });
            onDone(`Account “${staff.username}” deleted.`);
          })}
        >
          {busy ? 'Deleting…' : 'Delete account'}
        </button>
      </div>
    </Modal>
  );
}

/** Own password: just the new one, visible while typing if they want to check it. */
function PasswordForm({ token, onDone }: { token: string; onDone: () => void }) {
  const [next, setNext] = useState('');
  const [show, setShow] = useState(false);
  const { busy, error, setError, run } = useBusy();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (next.length < 8) return setError('Use at least 8 characters for the new password.');
    run(async () => {
      await api('/api/admin/password', token, { method: 'POST', body: JSON.stringify({ next }) });
      onDone();
    });
  };

  return (
    <form className="ca-form" onSubmit={submit}>
      <label className="ca-field">
        <span>New password (at least 8 characters)</span>
        <span className="ca-pass">
          <input type={show ? 'text' : 'password'} value={next} onChange={(e) => setNext(e.target.value)} autoComplete="new-password" maxLength={200} autoFocus />
          <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? 'Hide password' : 'Show password'}>{show ? 'Hide' : 'Show'}</button>
        </span>
      </label>
      {error && <p className="ca-error" role="alert">{error}</p>}
      <button type="submit" className="ca-btn ca-btn-primary" disabled={busy || !next}>{busy ? 'Saving…' : 'Change password'}</button>
    </form>
  );
}

/** `reminder`: opened by itself because they signed in with the default password again. */
function PasswordModal({ token, reminder, onDone, onClose }: { token: string; reminder?: boolean; onDone: () => void; onClose: () => void }) {
  const [done, setDone] = useState(false);
  return (
    <Modal title={reminder ? 'Change your password' : 'Change my password'} onClose={onClose}>
      {done ? (
        <>
          <p className="ca-ok">Your password has been changed. Your other devices were signed out.</p>
          <button type="button" className="ca-btn ca-btn-primary" onClick={onClose}>Done</button>
        </>
      ) : (
        <>
          {reminder && <p className="ca-alert">You are still using the default password, so other people could guess it and open patient details. Please choose your own.</p>}
          <PasswordForm token={token} onDone={() => {
            setDone(true);
            onDone();
          }} />
          {reminder && <button type="button" className="ca-link ca-later" onClick={onClose}>Remind me next time</button>}
        </>
      )}
    </Modal>
  );
}
