'use client';

/* eslint-disable @typescript-eslint/no-explicit-any */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import Select from '@/components/ui/Select';
import CrmView, { statusLabel, type Contact } from './CrmView';
import Modal from './Modal';
import { SLOTS, slotLabel, bookingDay, bookingWhen, dubaiToday, type Booking } from './appointments';
import { CHAT_URL, ChatLink, type ChatMessage, type ChatProfile } from '@/lib/chat';

/**
 * Staff console for the website chat (served at /crm; /chat redirects there).
 * Signs in against the built-in chat API (POST /api/admin/login, server/chat/) and then stays live through /api/admin/live
 * (plain HTTP checked every few seconds, so it runs on Vercel; see ChatLink in lib/chat.ts).
 */

type Staff = { username: string; name: string; role: 'owner' | 'agent'; createdAt?: string; lastLoginAt?: string | null };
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
type Filter = 'all' | 'unread' | 'bookings' | 'mine' | 'open' | 'closed';
const isRequested = (c: Conv) => c.booking?.status === 'requested';

const TOKEN_KEY = 'noor-admin-token';
const SOUND_KEY = 'noor-admin-sound';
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
  if (!res.ok) throw Object.assign(new Error(body.error || `Request failed (${res.status})`), { status: res.status });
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
  name.replace(/[^\p{L}\p{N} ]/gu, '').split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || '?';
const waLink = (phone: string) => `https://wa.me/${phone.replace(/[^\d]/g, '')}`;

let audioCtx: AudioContext | null = null;
function beep() {
  try {
    const Ctx = window.AudioContext || (window as any).webkitAudioContext;
    audioCtx = audioCtx || new Ctx();
    const ctx = audioCtx;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(880, ctx.currentTime);
    o.frequency.setValueAtTime(1320, ctx.currentTime + 0.09);
    g.gain.setValueAtTime(0.0001, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.15, ctx.currentTime + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.3);
    o.connect(g).connect(ctx.destination);
    o.start();
    o.stop(ctx.currentTime + 0.32);
  } catch { /* no audio */ }
}

function download(name: string, text: string, type = 'text/plain') {
  const url = URL.createObjectURL(new Blob([text], { type: `${type};charset=utf-8` }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// ---------------------------------------------------------------- icons
const Icon = {
  search: <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="2" /><path d="m20 20-3.5-3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>,
  send: <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12 20 4l-6 16-2.5-6.5L4 12z" fill="currentColor" /></svg>,
  back: <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5 8 12l7 7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>,
  info: <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="2" /><path d="M12 11v6M12 7.5v.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>,
  bolt: <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M13 3 5 14h6l-1 7 8-11h-6z" fill="currentColor" /></svg>,
  close: <svg width="16" height="16" viewBox="0 0 18 18" aria-hidden="true"><path d="M4 4l10 10M14 4 4 14" stroke="currentColor" strokeWidth="2" /></svg>,
  check: <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><path d="M1.5 8.5 4.5 11.5 10.5 4.5M6.5 11.5 12.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>,
  phone: <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z" fill="currentColor" /></svg>,
  wa: <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3zm4.6 12.6c-.2.6-1.1 1.1-1.6 1.2-.4.1-.9.1-1.5-.1a13 13 0 0 1-1.4-.5 10.6 10.6 0 0 1-4.1-3.6c-.3-.4-1-1.4-1-2.6s.6-1.8.9-2.1c.2-.2.5-.3.6-.3h.5c.1 0 .4 0 .6.4l.8 1.9c.1.1.1.3 0 .5l-.3.4-.4.4c-.1.1-.3.3-.1.6.2.3.7 1.2 1.5 1.9 1 .9 1.9 1.2 2.2 1.3.3.1.4.1.6-.1l.8-1c.2-.3.4-.2.6-.1l1.8.9c.3.1.4.2.5.3.1.1.1.6-.1 1.2z" fill="currentColor" /></svg>,
  mail: <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6.5A1.5 1.5 0 0 1 4.5 5h15A1.5 1.5 0 0 1 21 6.5v11a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5zm2 .9v.3l7 4.6 7-4.6v-.3z" fill="currentColor" /></svg>,
};

// ---------------------------------------------------------------- root
export default function ChatConsole() {
  const [phase, setPhase] = useState<'checking' | 'login' | 'app'>('checking');
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<Staff | null>(null);
  const [notice, setNotice] = useState('');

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

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password) {
      setError('Enter your username and password.');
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
      setBusy(false);
    }
  };

  return (
    <main className="ca-login">
      <form className="ca-login-card" onSubmit={submit} noValidate>
        <img src="/images/logo/Noor-AlZahra.webp" alt="Noor Alzahra Clinic" width={150} height={56} />
        <h1>Live chat console</h1>
        <p className="ca-muted">Sign in to answer website visitors.</p>
        {notice && <p className="ca-alert">{notice}</p>}
        <label className="ca-field">
          <span>Username</span>
          <input value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" autoCapitalize="none" spellCheck={false} autoFocus />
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
    </main>
  );
}

// ---------------------------------------------------------------- console
function ConsoleView({ token, user, onSignOut, onUser }: { token: string; user: Staff; onSignOut: (msg?: string) => void; onUser: (u: Staff) => void }) {
  const [convs, setConvs] = useState<Record<string, Conv>>({});
  const [msgs, setMsgs] = useState<Record<string, ChatMessage[]>>({});
  const [selected, setSelected] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>('all');
  const [query, setQuery] = useState('');
  const [typing, setTyping] = useState<Record<string, number>>({});
  const [autoReply, setAutoReply] = useState(true);
  const [online, setOnline] = useState<{ username: string; name: string }[]>([]);
  const [conn, setConn] = useState<'connecting' | 'open' | 'closed'>('connecting');
  const [sound, setSound] = useState(true);
  const [notifyPerm, setNotifyPerm] = useState<NotificationPermission | 'unsupported'>('default');
  const [showDetails, setShowDetails] = useState(true);
  const [mobileThread, setMobileThread] = useState(false);
  const [staff, setStaff] = useState<Staff[]>([]);
  const [maxStaff, setMaxStaff] = useState(3);
  const [modal, setModal] = useState<null | 'password'>(null);
  const [view, setView] = useState<'chats' | 'contacts' | 'staff'>('chats');
  const [contacts, setContacts] = useState<Record<string, Contact>>({});
  const [openContact, setOpenContact] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());

  const wsRef = useRef<ChatLink | null>(null);
  const selectedRef = useRef<string | null>(null);
  const soundRef = useRef(true);
  const convsRef = useRef(convs);
  const handlerRef = useRef<(d: any) => void>(() => {});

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
    setSound(readLS(SOUND_KEY) !== 'off');
    setNotifyPerm(typeof Notification === 'undefined' ? 'unsupported' : Notification.permission);
    loadStaff();
    api<{ contacts: Contact[] }>('/api/admin/contacts', token)
      .then((r) => setContacts(Object.fromEntries(r.contacts.map((c) => [c.id, c]))))
      .catch(() => {});
    const id = setInterval(() => setNowMs(Date.now()), 30_000);
    return () => clearInterval(id);
  }, [loadStaff, token]);

  const alertNew = (id: string, m: ChatMessage) => {
    if (soundRef.current) beep();
    const c = convsRef.current[id];
    const hidden = document.visibilityState !== 'visible';
    if (typeof Notification !== 'undefined' && Notification.permission === 'granted' && (hidden || selectedRef.current !== id)) {
      const n = new Notification(c ? displayName(c) : 'New chat message', { body: m.text.slice(0, 140), tag: id, icon: '/images/icon.webp' });
      n.onclick = () => {
        window.focus();
        openConv(id);
        n.close();
      };
    }
  };

  handlerRef.current = (d: any) => {
    switch (d.type) {
      case 'init':
        setConvs(Object.fromEntries((d.conversations as Conv[]).map((c) => [c.id, c])));
        setAutoReply(d.settings?.autoReply !== false);
        setOnline(d.staff || []);
        if (d.user && (d.user.name !== user.name || d.user.role !== user.role)) onUser({ ...user, ...d.user });
        if (selectedRef.current) send({ type: 'open', visitorId: selectedRef.current });
        break;
      case 'conversation':
        setConvs((p) => ({ ...p, [d.conversation.id]: d.conversation }));
        break;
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
          if (selectedRef.current === id && document.visibilityState === 'visible') send({ type: 'read', visitorId: id });
          else alertNew(id, m);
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

  const totalUnread = Object.values(convs).reduce((n, c) => n + (c.unread || 0), 0);
  const newContacts = Object.values(contacts).filter((c) => c.status === 'new').length;
  useEffect(() => {
    document.title = `${totalUnread ? `(${totalUnread}) ` : ''}Live chat · Noor Alzahra`;
  }, [totalUnread]);

  function openConv(id: string) {
    setSelected(id);
    setMobileThread(true);
    // On tablets and phones the details panel covers the thread, so open chats without it.
    if (window.matchMedia('(max-width: 1199px)').matches) setShowDetails(false);
    send({ type: 'open', visitorId: id });
  }

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return Object.values(convs)
      .filter((c) => {
        if (filter === 'unread' && !c.unread) return false;
        if (filter === 'bookings' && !isRequested(c)) return false;
        if (filter === 'mine' && c.assignedTo !== user.username) return false;
        if (filter === 'open' && c.status !== 'open') return false;
        if (filter === 'closed' && c.status !== 'closed') return false;
        if (!q) return true;
        return [c.profile.name, c.profile.phone, c.profile.email, c.profile.clinic, c.last?.text, c.id].some((v) => v && v.toLowerCase().includes(q));
      })
      .sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1));
  }, [convs, filter, query, user.username]);

  const counts = useMemo(() => {
    const all = Object.values(convs);
    return {
      all: all.length,
      unread: all.filter((c) => c.unread).length,
      bookings: all.filter(isRequested).length,
      mine: all.filter((c) => c.assignedTo === user.username).length,
      open: all.filter((c) => c.status === 'open').length,
      closed: all.filter((c) => c.status === 'closed').length,
    };
  }, [convs, user.username]);

  const conv = selected ? convs[selected] : null;

  const toggleSound = () => {
    const next = !sound;
    setSound(next);
    writeLS(SOUND_KEY, next ? 'on' : 'off');
    if (next) beep();
  };
  const enableNotifications = async () => {
    if (typeof Notification === 'undefined') return;
    setNotifyPerm(await Notification.requestPermission());
  };
  const exportAll = async () => {
    try {
      const data = await api('/api/admin/export', token);
      download(`noor-chats-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(data, null, 2), 'application/json');
    } catch (e: any) {
      alert(e.message);
    }
  };

  return (
    <div className={`ca-app${view !== 'chats' ? ' is-crm' : ''}${mobileThread ? ' is-thread' : ''}${showDetails && conv ? ' has-details' : ''}`}>
      {/* A div, not <header>: the site's legacy template CSS restyles every <header> on small screens. */}
      <div className="ca-top" role="banner">
        <Link href="/" className="ca-brand" title="Open the website">
          <img src="/images/icon.webp" alt="" width={30} height={30} />
          <span className="ca-hide-sm">Noor Alzahra</span>
        </Link>
        <nav className="ca-tabs" aria-label="Console sections">
          <button type="button" className={view === 'chats' ? 'is-active' : ''} aria-current={view === 'chats' ? 'page' : undefined} onClick={() => setView('chats')}>
            Chats{totalUnread > 0 && <span className="ca-badge">{totalUnread}</span>}
          </button>
          <button type="button" className={view === 'contacts' ? 'is-active' : ''} aria-current={view === 'contacts' ? 'page' : undefined} onClick={() => setView('contacts')}>
            Contacts{newContacts > 0 && <span className="ca-badge is-new">{newContacts}</span>}
          </button>
          <button type="button" className={view === 'staff' ? 'is-active' : ''} aria-current={view === 'staff' ? 'page' : undefined} onClick={() => setView('staff')}>
            Staff<span className="ca-badge is-soft">{online.length}</span>
          </button>
        </nav>
        <span className={`ca-conn is-${conn}`}>{conn === 'open' ? 'Connected' : conn === 'connecting' ? 'Connecting…' : 'Reconnecting…'}</span>
        <div className="ca-online" title={online.map((s) => s.name).join(', ')}>
          {online.slice(0, 4).map((s) => <span key={s.username} className="ca-avatar ca-avatar-sm">{initials(s.name)}</span>)}
          <span className="ca-muted">{online.length} staff online</span>
        </div>
        <div className="ca-top-actions">
          <label className="ca-switch" title="The assistant answers common questions until a staff member replies">
            <input type="checkbox" checked={autoReply} onChange={(e) => send({ type: 'settings', autoReply: e.target.checked })} />
            <span className="ca-switch-ui" aria-hidden="true" />
            <span>Auto-reply</span>
          </label>
          <div className="ca-menu">
            <button type="button" className="ca-btn ca-btn-ghost" aria-haspopup="menu" aria-expanded={menuOpen} onClick={() => setMenuOpen((o) => !o)}>
              <span className="ca-avatar ca-avatar-sm">{initials(user.name)}</span>
              <span className="ca-hide-sm">{user.name}</span>
            </button>
            {menuOpen && (
              <div className="ca-menu-list" role="menu" onClick={() => setMenuOpen(false)}>
                <p className="ca-menu-head">{user.name}<small>{user.username} · {user.role === 'owner' ? 'Owner' : 'Staff'}</small></p>
                <button type="button" role="menuitem" onClick={toggleSound}>{sound ? 'Turn sound off' : 'Turn sound on'}</button>
                {notifyPerm === 'default' && <button type="button" role="menuitem" onClick={enableNotifications}>Turn on desktop alerts</button>}
                {notifyPerm === 'denied' && <span className="ca-menu-note">Desktop alerts are blocked in this browser</span>}
                <button type="button" role="menuitem" onClick={() => setView('staff')}>Staff accounts</button>
                <button type="button" role="menuitem" onClick={() => setModal('password')}>Change my password</button>
                <button type="button" role="menuitem" onClick={exportAll}>Export all chats</button>
                <button type="button" role="menuitem" className="is-danger" onClick={() => onSignOut()}>Sign out</button>
              </div>
            )}
          </div>
        </div>
      </div>

      {view === 'contacts' && (
        <CrmView
          token={token}
          contacts={contacts}
          staff={staff}
          me={user}
          open={openContact}
          setOpen={setOpenContact}
          hasChat={(id) => !!convs[id]}
          onOpenChat={(id) => {
            setView('chats');
            openConv(id);
          }}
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
          onShowChats={() => setView('chats')}
        />
      )}

      <aside className="ca-list">
        <div className="ca-search">
          {Icon.search}
          <input type="search" placeholder="Search name, phone, message" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search conversations" />
        </div>
        <div className="ca-filters" role="tablist" aria-label="Filter conversations">
          {(['all', 'unread', 'bookings', 'mine', 'open', 'closed'] as Filter[]).map((f) => (
            <button key={f} type="button" role="tab" aria-selected={filter === f} className={filter === f ? 'is-active' : ''} onClick={() => setFilter(f)}>
              {f[0].toUpperCase() + f.slice(1)}
              <span>{counts[f]}</span>
            </button>
          ))}
        </div>
        <ul className="ca-convs">
          {list.length === 0 && <li className="ca-empty">{Object.keys(convs).length ? 'No conversations match.' : 'No chats yet. New website chats appear here.'}</li>}
          {list.map((c) => (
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
                      {typing[c.id] ? <em>typing…</em> : c.last ? `${c.last.from === 'admin' ? 'You: ' : c.last.from === 'bot' ? 'Assistant: ' : ''}${c.last.text}` : 'Details shared, no message yet'}
                    </span>
                    {c.unread > 0 && <span className="ca-badge">{c.unread}</span>}
                  </span>
                  <span className="ca-conv-tags">
                    {isRequested(c) && <span className="ca-tag ca-tag-book">📅 Booking request</span>}
                    {c.booking?.status === 'confirmed' && <span className="ca-tag ca-tag-ok">Booked {bookingDay(c.booking.date)}</span>}
                    {c.booking?.status === 'cancelled' && <span className="ca-tag ca-tag-cancel">Cancelled</span>}
                    {c.status === 'closed' && <span className="ca-tag">Closed</span>}
                    {c.profile.clinic && <span className="ca-tag ca-tag-soft">{c.profile.clinic}</span>}
                    {c.assignedTo && <span className="ca-tag ca-tag-soft">@{c.assignedTo}</span>}
                    {c.lang !== 'en' && <span className="ca-tag ca-tag-soft">{LANG_NAMES[c.lang] || c.lang}</span>}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </aside>

      <section className="ca-thread" aria-label="Conversation">
        {conv ? (
          <Thread
            key={conv.id}
            conv={conv}
            messages={msgs[conv.id]}
            typing={!!typing[conv.id]}
            nowMs={nowMs}
            send={send}
            onBack={() => setMobileThread(false)}
            onToggleDetails={() => setShowDetails((s) => !s)}
          />
        ) : (
          <div className="ca-placeholder">
            <img src="/images/icon.webp" alt="" width={56} height={56} />
            <h2>Select a conversation</h2>
            <p className="ca-muted">{totalUnread ? `${totalUnread} unread message${totalUnread === 1 ? '' : 's'} waiting.` : 'You’re all caught up.'}</p>
          </div>
        )}
      </section>

      {conv && showDetails && (
        <Details
          key={conv.id}
          conv={conv}
          staff={staff}
          send={send}
          messages={msgs[conv.id] || []}
          onClose={() => setShowDetails(false)}
          contact={Object.values(contacts).find((c) => c.conversationId === conv.id) || null}
          onOpenContact={(id) => {
            setOpenContact(id);
            setView('contacts');
          }}
        />
      )}

      {modal === 'password' && <PasswordModal token={token} onClose={() => setModal(null)} />}
    </div>
  );
}

// ---------------------------------------------------------------- thread
function Thread({
  conv, messages, typing, nowMs, send, onBack, onToggleDetails,
}: {
  conv: Conv;
  messages: ChatMessage[] | undefined;
  typing: boolean;
  nowMs: number;
  send: (f: object) => boolean;
  onBack: () => void;
  onToggleDetails: () => void;
}) {
  const [draft, setDraft] = useState('');
  const [cannedOpen, setCannedOpen] = useState(false);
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

  const submit = (e?: React.FormEvent) => {
    e?.preventDefault();
    const text = draft.trim();
    if (!text) return;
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
          <button type="button" className="ca-icon-btn" onClick={onToggleDetails} aria-label="Visitor details">{Icon.info}</button>
        </div>
      </div>

      <div className="ca-messages" ref={bodyRef} aria-live="polite">
        {!messages && <div className="ca-splash"><span className="ca-spinner" aria-label="Loading messages" /></div>}
        {messages && messages.length === 0 && <p className="ca-empty">The visitor shared their details but hasn’t written yet.</p>}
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
                  <BookingCard conv={conv} send={send} request={m.booking} latest={i === lastRequestIdx} />
                ) : (
                  <p dir="auto">{m.text}</p>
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
          placeholder={conv.status === 'closed' ? 'Chat is closed. Sending a reply reopens it.' : 'Type a reply. Enter to send, Shift+Enter for a new line'}
          onChange={(e) => onDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              submit();
            }
          }}
        />
        <button type="submit" className="ca-send" disabled={!draft.trim()} aria-label="Send">{Icon.send}</button>
      </form>
    </>
  );
}

// ---------------------------------------------------------------- details
function Details({
  conv, staff, send, messages, onClose, contact, onOpenContact,
}: {
  conv: Conv;
  staff: Staff[];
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
            {(['name', 'phone', 'email', 'clinic'] as const).map((k) => (
              <label key={k} className="ca-field">
                <span>{k[0].toUpperCase() + k.slice(1)}</span>
                <input value={profile[k]} onChange={(e) => setProfile((p) => ({ ...p, [k]: e.target.value }))} dir={k === 'name' ? 'auto' : 'ltr'} />
              </label>
            ))}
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
              <dt>Clinic</dt><dd>{conv.profile.clinic || 'Any'}</dd>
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
            <span className="ca-label">In the CRM</span>
            <div className="ca-row">
              <span className={`ca-status is-${contact.status}`}>{statusLabel(contact.status)}</span>
              {contact.followUpAt && <span className="ca-muted ca-small">Follow up {contact.followUpAt}</span>}
              <button type="button" className="ca-link" onClick={() => onOpenContact(contact.id)}>Open contact</button>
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
        <button type="button" className="ca-btn ca-btn-danger ca-btn-sm" onClick={remove}>Delete</button>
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
  conv, send, request, latest, compact,
}: {
  conv: Conv;
  send: (f: object) => boolean;
  request: Booking;
  latest: boolean;
  compact?: boolean;
}) {
  const [dialog, setDialog] = useState<null | 'change' | 'cancel'>(null);
  const b = latest ? conv.booking : undefined;
  const state = b?.status; // only the newest request can still be acted on
  const shown = b && state !== 'requested' ? b : request;
  const confirm = (x: Booking) => send({ type: 'confirm_booking', visitorId: conv.id, ...x });

  return (
    <div className={`ca-book${compact ? ' is-compact' : ''}${state === 'confirmed' ? ' is-confirmed' : ''}${state === 'cancelled' ? ' is-cancelled' : ''}`}>
      {!compact && <span className="ca-book-title">📅 Appointment request</span>}
      <strong className="ca-book-when">{bookingWhen(shown)}</strong>
      {shown.service && <span className="ca-book-service">{shown.service}</span>}

      {state === 'requested' && (
        <div className="ca-book-actions">
          <button type="button" className="ca-btn ca-btn-primary ca-btn-sm" onClick={() => confirm(request)}>Confirm</button>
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
const ROLE_OPTIONS = [
  { value: 'agent', label: 'Staff', hint: 'Answers chats' },
  { value: 'owner', label: 'Owner', hint: 'Also manages staff accounts' },
];

/** Random readable password for "Generate". */
function makePassword() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
  const bytes = crypto.getRandomValues(new Uint8Array(10));
  return Array.from(bytes, (b) => chars[b % chars.length]).join('') + '@' + (bytes[0] % 90 + 10);
}

type StaffDialog =
  | { kind: 'add' }
  | { kind: 'edit'; staff: Staff }
  | { kind: 'password'; staff: Staff }
  | { kind: 'delete'; staff: Staff };

/** Staff page: who is on the team, their workload, and (for owners) account management. */
function StaffView({
  token, me, staff, maxStaff, online, convs, contacts, nowMs, reload, onShowChats,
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
}) {
  const isOwner = me.role === 'owner';
  // Every account except the main admin counts as a staff seat.
  const used = Math.max(0, staff.length - 1);
  const full = used >= maxStaff;
  const onlineSet = new Set(online.map((o) => o.username));
  const today = new Date(nowMs).toISOString().slice(0, 10);
  const [dialog, setDialog] = useState<StaffDialog | null>(null);
  const [notice, setNotice] = useState('');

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

  return (
    <section className="ca-crm ca-team">
      <div className="ca-crm-main">
        <div className="ca-crm-head">
          <div>
            <h1>Staff</h1>
            <p className="ca-muted">{onlineSet.size} online now · {staff.length} {staff.length === 1 ? 'account' : 'accounts'}</p>
          </div>
          {isOwner && (
            <button type="button" className="ca-btn ca-btn-primary" onClick={() => setDialog({ kind: 'add' })} disabled={full} title={full ? 'All staff places are in use' : undefined}>
              + Add staff
            </button>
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
            const st = stats(s.username);
            const isOnline = onlineSet.has(s.username);
            const isMe = s.username === me.username;
            return (
              <li key={s.username} className="ca-team-card">
                <div className="ca-team-top">
                  <span className="ca-avatar ca-avatar-lg">
                    {initials(s.name)}
                    {isOnline && <i className="ca-dot" aria-label="Online" />}
                  </span>
                  <div className="ca-team-who">
                    <strong>{s.name}{isMe && <small className="ca-muted"> (you)</small>}</strong>
                    <span className="ca-muted">@{s.username}</span>
                  </div>
                  <span className={`ca-tag ${s.role === 'owner' ? '' : 'ca-tag-soft'}`}>{s.role === 'owner' ? 'Owner' : 'Staff'}</span>
                </div>
                <p className={`ca-team-seen${isOnline ? ' is-online' : ''}`}>
                  {isOnline ? 'Online now' : s.lastLoginAt ? `Last signed in ${fullDate(s.lastLoginAt)}` : 'Has not signed in yet'}
                </p>
                <dl className="ca-team-stats">
                  <div><dt>Open chats</dt><dd>{st.open}</dd></div>
                  <div><dt>All chats</dt><dd>{st.chats}</dd></div>
                  <div><dt>Contacts</dt><dd>{st.contacts}</dd></div>
                  <div className={st.due ? 'is-due' : ''}><dt>Follow-ups due</dt><dd>{st.due}</dd></div>
                </dl>
                <div className="ca-team-actions">
                  {st.open > 0 && <button type="button" className="ca-btn ca-btn-ghost ca-btn-sm" onClick={onShowChats}>View chats</button>}
                  {isOwner && (
                    <>
                      <button type="button" className="ca-btn ca-btn-ghost ca-btn-sm" onClick={() => setDialog({ kind: 'edit', staff: s })}>Edit</button>
                      <button type="button" className="ca-btn ca-btn-ghost ca-btn-sm" onClick={() => setDialog({ kind: 'password', staff: s })}>Reset password</button>
                      {!isMe && <button type="button" className="ca-btn ca-btn-danger ca-btn-sm" onClick={() => setDialog({ kind: 'delete', staff: s })}>Delete</button>}
                    </>
                  )}
                </div>
              </li>
            );
          })}
          {isOwner && Array.from({ length: Math.max(0, maxStaff - used) }, (_, i) => (
            <li key={`free-${i}`} className="ca-team-card is-free">
              <button type="button" onClick={() => setDialog({ kind: 'add' })}>
                <span aria-hidden="true">+</span>
                Free staff place
              </button>
            </li>
          ))}
        </ul>
        {!isOwner && <p className="ca-muted ca-team-note">Only owners can add or change staff accounts.</p>}
      </div>

      {dialog?.kind === 'add' && <StaffForm token={token} onClose={() => setDialog(null)} onDone={done} />}
      {dialog?.kind === 'edit' && <StaffForm token={token} staff={dialog.staff} me={me} onClose={() => setDialog(null)} onDone={done} />}
      {dialog?.kind === 'password' && <ResetPassword token={token} staff={dialog.staff} onClose={() => setDialog(null)} onDone={done} />}
      {dialog?.kind === 'delete' && <DeleteStaff token={token} staff={dialog.staff} onClose={() => setDialog(null)} onDone={done} />}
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

/** Add a staff account, or edit name and role of an existing one. */
function StaffForm({ token, staff, me, onClose, onDone }: { token: string; staff?: Staff; me?: Staff; onClose: () => void; onDone: (msg: string) => void }) {
  const editing = !!staff;
  const [form, setForm] = useState({ username: staff?.username || '', name: staff?.name || '', password: editing ? '' : makePassword(), role: staff?.role || 'agent' });
  const { busy, error, setError, run } = useBusy();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing && form.password.length < 8) return setError('Use at least 8 characters for the password.');
    run(async () => {
      if (editing) {
        await api(`/api/admin/admins/${encodeURIComponent(staff.username)}`, token, { method: 'PATCH', body: JSON.stringify({ name: form.name, role: form.role }) });
        onDone(`Saved changes for ${form.name || staff.username}.`);
      } else {
        await api('/api/admin/admins', token, { method: 'POST', body: JSON.stringify(form) });
        onDone(`Account “${form.username}” created. Password: ${form.password}  (share it with them, then they can change it).`);
      }
    });
  };

  return (
    <Modal title={editing ? `Edit ${staff.name}` : 'Add a staff account'} onClose={onClose}>
      <form className="ca-form" onSubmit={submit}>
        <div className="ca-grid2">
          <label className="ca-field">
            <span>Display name</span>
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Reception desk" autoFocus maxLength={60} />
          </label>
          <label className="ca-field">
            <span>Username</span>
            <input value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value.toLowerCase() })} autoCapitalize="none" spellCheck={false} placeholder="e.g. reception" disabled={editing} maxLength={32} />
          </label>
          {!editing && (
            <label className="ca-field">
              <span>Password</span>
              <span className="ca-pw-row">
                <input type="text" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} autoComplete="new-password" spellCheck={false} />
                <button type="button" className="ca-btn ca-btn-ghost ca-btn-sm" onClick={() => setForm({ ...form, password: makePassword() })}>Generate</button>
              </span>
            </label>
          )}
          <div className="ca-field">
            <span id="staff-role">Role</span>
            <Select
              value={form.role}
              options={ROLE_OPTIONS}
              onChange={(v) => setForm({ ...form, role: v as Staff['role'] })}
              aria-labelledby="staff-role"
              disabled={editing && staff.username === me?.username}
            />
          </div>
        </div>
        {error && <p className="ca-error" role="alert">{error}</p>}
        <div className="ca-modal-actions">
          <button type="button" className="ca-btn ca-btn-ghost" onClick={onClose}>Cancel</button>
          <button type="submit" className="ca-btn ca-btn-primary" disabled={busy}>{busy ? 'Saving…' : editing ? 'Save changes' : 'Create account'}</button>
        </div>
      </form>
    </Modal>
  );
}

function ResetPassword({ token, staff, onClose, onDone }: { token: string; staff: Staff; onClose: () => void; onDone: (msg: string) => void }) {
  const [pw, setPw] = useState(makePassword);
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
          <span>New password</span>
          <span className="ca-pw-row">
            <input type="text" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="new-password" spellCheck={false} autoFocus />
            <button type="button" className="ca-btn ca-btn-ghost ca-btn-sm" onClick={() => setPw(makePassword())}>Generate</button>
          </span>
        </label>
        <p className="ca-muted">They will be signed out and need this password to sign in again.</p>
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
      <p>The account <strong>@{staff.username}</strong> will be removed and signed out. Their chats and contacts stay, but will no longer be assigned to anyone who can sign in.</p>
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

function PasswordModal({ token, onClose }: { token: string; onClose: () => void }) {
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (next.length < 8) return setError('Use at least 8 characters for the new password.');
    if (next !== confirm) return setError('The new passwords don’t match.');
    setBusy(true);
    try {
      await api('/api/admin/password', token, { method: 'POST', body: JSON.stringify({ current, next }) });
      setDone(true);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal title="Change my password" onClose={onClose}>
      {done ? (
        <>
          <p className="ca-ok">Your password has been changed.</p>
          <button type="button" className="ca-btn ca-btn-primary" onClick={onClose}>Done</button>
        </>
      ) : (
        <form className="ca-form" onSubmit={submit}>
          <label className="ca-field"><span>Current password</span><input type="password" value={current} onChange={(e) => setCurrent(e.target.value)} autoComplete="current-password" autoFocus /></label>
          <label className="ca-field"><span>New password</span><input type="password" value={next} onChange={(e) => setNext(e.target.value)} autoComplete="new-password" /></label>
          <label className="ca-field"><span>Repeat new password</span><input type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="new-password" /></label>
          {error && <p className="ca-error" role="alert">{error}</p>}
          <button type="submit" className="ca-btn ca-btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Change password'}</button>
        </form>
      )}
    </Modal>
  );
}
