'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { useI18n } from './LanguageProvider';
import Select from './ui/Select';
import ChatBookingPicker from './ChatBookingPicker';
import { clinicsData } from '@/data/clinics';

const CLINIC_PHONE = '+971562968753';
const CLINIC_WHATSAPP = '971562968753';
import { CHAT_URL, ChatLink, type ChatFrame, type ChatFrom, type ChatMessage, type ChatProfile } from '@/lib/chat';

/**
 * Website chat widget. Talks to the chat in server/chat/ through the site's own /api/chat/visitor
 * (plain HTTP checked every few seconds, so it runs on Vercel; see ChatLink in lib/chat.ts).
 * Staff answer from the console at /crm.
 * Server address: NEXT_PUBLIC_CHAT_URL (see lib/chat.ts).
 *
 * Stage 1: the visitor fills in their details (name, mobile, email, clinic, first message).
 * Stage 2: live chat with the assistant and the clinic team.
 */
const VISITOR_URL = `${CHAT_URL}/api/chat/visitor`;
const VISITOR_KEY = 'noor-visitor-id';
const STARTED_KEY = 'noor-chat-started';
const PROFILE_KEY = 'noor-chat-profile';

type From = ChatFrom;
type Message = ChatMessage;
type Status = 'idle' | 'connecting' | 'open' | 'offline';
type Profile = ChatProfile;
type FormErrors = Partial<Record<'name' | 'phone' | 'email', string>>;

export function openChat() {
  window.dispatchEvent(new Event('noor:open-chat'));
}

function safeGet(key: string) {
  try { return window.localStorage.getItem(key); } catch { return null; }
}
function safeSet(key: string, v: string) {
  try { window.localStorage.setItem(key, v); } catch { /* ignore */ }
}
function safeDel(key: string) {
  try { window.localStorage.removeItem(key); } catch { /* ignore */ }
}
function visitorId() {
  let id = safeGet(VISITOR_KEY);
  if (!id) {
    id = (crypto as Crypto & { randomUUID?: () => string }).randomUUID?.() ?? `v-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    safeSet(VISITOR_KEY, id);
  }
  return id;
}
const hasProfile = (p?: Partial<Profile> | null) => !!(p && (p.name || p.phone));

export default function ChatWidget() {
  const { t, lang } = useI18n();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<Status>('idle');
  const [messages, setMessages] = useState<Message[]>([]);
  const [typing, setTyping] = useState<From | null>(null);
  const [text, setText] = useState('');
  const [unread, setUnread] = useState(0);
  const [agents, setAgents] = useState(0);
  const [adminReadAt, setAdminReadAt] = useState<string | null>(null);
  const [stage, setStage] = useState<'form' | 'chat'>('form');
  const [form, setForm] = useState<Profile & { message: string }>({ name: '', phone: '', email: '', clinic: '', message: '' });
  const [errors, setErrors] = useState<FormErrors>({});
  // Closed-chat card the visitor chose to move past with "Start a new chat".
  const [dismissedClosed, setDismissedClosed] = useState<string | null>(null);
  // The server turned down a booking slot (e.g. it passed while the picker was open).
  const [bookingError, setBookingError] = useState(false);

  const wsRef = useRef<ChatLink | null>(null);
  const retryRef = useRef(0);
  const retryTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const typingTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastTypingSent = useRef(0);
  const openRef = useRef(open);
  const langRef = useRef(lang);
  const pageRef = useRef(pathname);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const shouldConnect = useRef(false);
  const connectRef = useRef<() => void>(() => {});
  // Details submitted before the socket was open: sent as soon as it opens.
  const pendingProfile = useRef<object | null>(null);
  const submitted = useRef(false);

  useEffect(() => {
    openRef.current = open;
    langRef.current = lang;
    pageRef.current = pathname;
  });

  const send = useCallback((frame: object) => {
    const ws = wsRef.current;
    if (ws && ws.readyState === ChatLink.OPEN) {
      ws.send(frame);
      return true;
    }
    return false;
  }, []);

  const connect = useCallback(() => {
    if (wsRef.current && wsRef.current.readyState <= ChatLink.OPEN) return;
    shouldConnect.current = true;
    setStatus('connecting');
    const id = visitorId();
    const ws = new ChatLink(VISITOR_URL, () => ({ visitorId: id, lang: langRef.current, page: pageRef.current }));
    ws.fast = openRef.current;
    wsRef.current = ws;

    ws.onopen = () => {
      retryRef.current = 0;
      setStatus('open');
      ws.send({ type: 'page', page: pageRef.current });
      if (pendingProfile.current) {
        ws.send(pendingProfile.current);
        pendingProfile.current = null;
      }
    };

    ws.onmessage = (data: ChatFrame) => {
      if (!data || typeof data.type !== 'string') return;
      switch (data.type) {
        case 'history':
          setMessages(data.messages || []);
          setAdminReadAt(data.adminReadAt || null);
          if (hasProfile(data.profile)) {
            setStage('chat');
            safeSet(PROFILE_KEY, '1');
            safeSet(STARTED_KEY, '1');
          } else if (!submitted.current) {
            // The clinic removed this conversation (or it never started): ask for details again.
            setStage('form');
            safeDel(PROFILE_KEY);
          }
          break;
        case 'profile':
          if (hasProfile(data.profile)) {
            setStage('chat');
            safeSet(PROFILE_KEY, '1');
            safeSet(STARTED_KEY, '1');
          }
          break;
        case 'message': {
          const m: Message = data.message;
          setTyping(null);
          setMessages((prev) => (prev.some((p) => p.id === m.id) ? prev : [...prev, m]));
          if (m.from !== 'visitor' && !openRef.current) setUnread((u) => u + 1);
          break;
        }
        case 'typing':
          setTyping(data.from || 'admin');
          if (typingTimer.current) clearTimeout(typingTimer.current);
          typingTimer.current = setTimeout(() => setTyping(null), 4000);
          break;
        case 'presence':
          setAgents(Number(data.agents) || 0);
          break;
        case 'read':
          setAdminReadAt(data.at || null);
          break;
        case 'error':
          if (data.code === 'booking') setBookingError(true);
          break;
        case 'reset':
          // Staff deleted the conversation.
          submitted.current = false;
          setMessages([]);
          setAdminReadAt(null);
          setStage('form');
          safeDel(PROFILE_KEY);
          safeDel(STARTED_KEY);
          break;
        default:
          break;
      }
    };

    ws.onclose = () => {
      if (wsRef.current !== ws) return; // an older socket closing after a newer one opened
      wsRef.current = null;
      if (!shouldConnect.current) return;
      retryRef.current += 1;
      if (retryRef.current > 3) {
        setStatus('offline');
        return;
      }
      setStatus('connecting');
      const delay = Math.min(1000 * 2 ** retryRef.current, 10000);
      retryTimer.current = setTimeout(() => connectRef.current(), delay);
    };
  }, []);

  // Reconnect automatically on later page loads once a chat has started,
  // so replies from the team still arrive.
  useEffect(() => {
    connectRef.current = connect;
    if (safeGet(PROFILE_KEY) === '1') setStage('chat'); // eslint-disable-line react-hooks/set-state-in-effect
    if (safeGet(STARTED_KEY)) connect();
    const onOpen = () => setOpen(true);
    window.addEventListener('noor:open-chat', onOpen);
    return () => {
      window.removeEventListener('noor:open-chat', onOpen);
      shouldConnect.current = false;
      if (retryTimer.current) clearTimeout(retryTimer.current);
      wsRef.current?.close();
    };
  }, [connect]);

  useEffect(() => {
    if (!open) return;
    setUnread(0); // eslint-disable-line react-hooks/set-state-in-effect
    connect();
    const id = setTimeout(() => (stage === 'form' ? nameRef.current : inputRef.current)?.focus(), 50);
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', onKey);
    return () => {
      clearTimeout(id);
      document.removeEventListener('keydown', onKey);
    };
  }, [open, connect, stage]);

  // Check for replies quickly while the chat is open, slowly while it is closed.
  useEffect(() => {
    if (wsRef.current) wsRef.current.fast = open;
  }, [open]);

  useEffect(() => {
    send({ type: 'lang', lang });
  }, [lang, send]);

  // Let the team see which page the visitor is on.
  useEffect(() => {
    send({ type: 'page', page: pathname });
  }, [pathname, send]);

  // Tell the team their replies were read.
  const last = messages[messages.length - 1];
  useEffect(() => {
    if (open && last && last.from !== 'visitor') send({ type: 'read' });
  }, [open, last, send]);

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, typing, open, stage]);

  const startChat = (e: React.FormEvent) => {
    e.preventDefault();
    const name = form.name.trim();
    const phone = form.phone.trim();
    const email = form.email.trim();
    const next: FormErrors = {};
    if (name.length < 2) next.name = t.chat.formNameError;
    if (phone.replace(/[^\d]/g, '').length < 7) next.phone = t.chat.formPhoneError;
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) next.email = t.chat.formEmailError;
    setErrors(next);
    if (Object.keys(next).length) return;

    const frame = { type: 'profile', name, phone, email, clinic: form.clinic, message: form.message.trim(), page: pathname };
    submitted.current = true;
    if (!send(frame)) {
      pendingProfile.current = frame;
      retryRef.current = 0;
      connect();
    }
    safeSet(PROFILE_KEY, '1');
    safeSet(STARTED_KEY, '1');
    setStage('chat');
    setForm((f) => ({ ...f, message: '' }));
    setTimeout(() => inputRef.current?.focus(), 50);
  };

  const submit = (e?: React.FormEvent) => {
    e?.preventDefault();
    const value = text.trim();
    if (!value) return;
    if (send({ type: 'message', text: value, page: pathname })) setText('');
  };

  const quickReply = (id: string) => send({ type: 'quick_reply', id });

  const onType = (v: string) => {
    setText(v);
    const now = Date.now();
    if (now - lastTypingSent.current > 2500) {
      lastTypingSent.current = now;
      send({ type: 'typing' });
    }
  };

  const retry = () => {
    retryRef.current = 0;
    connect();
  };

  const field = (k: keyof typeof form) => ({
    value: form[k],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm((f) => ({ ...f, [k]: e.target.value })),
  });

  const chips = last && last.from === 'bot' && last.quickReplies?.length ? last.quickReplies : null;
  const statusText =
    status === 'offline' ? t.chat.statusOffline
      : status === 'open' ? (agents > 0 ? t.chat.statusTeamOnline : t.chat.statusOnline)
        : status === 'idle' ? t.chat.statusOnline
          : t.chat.statusConnecting;
  const who = (f: From) => (f === 'bot' ? t.chat.bot : f === 'admin' ? t.chat.team : t.chat.you);
  // While the newest message is the "chat closed" card, it replaces the message box.
  const closedCard = last?.kind === 'closed' && dismissedClosed !== last.id ? last.id : null;
  const startNew = () => {
    setDismissedClosed(closedCard);
    setTimeout(() => inputRef.current?.focus(), 30);
  };
  // Only the newest "pick a time" prompt gets a picker, and only until the visitor has sent a slot.
  const lastBookingIdx = messages.map((m) => m.kind).lastIndexOf('booking');
  const bookingOpen =
    lastBookingIdx >= 0 && !messages.slice(lastBookingIdx + 1).some((m) => m.kind === 'booking_request') ? messages[lastBookingIdx].id : null;
  const requestBooking = (b: { date: string; time: string; service: string }) => {
    setBookingError(false);
    send({ type: 'booking', ...b });
  };
  const lastVisitorIdx = messages.map((m) => m.from).lastIndexOf('visitor');
  const clinicOptions = clinicsData.filter((c) => c.area.en);

  return (
    <div className="nz-chat">
      <div
        className={`nz-chat-panel${open ? ' is-open' : ''}`}
        role="dialog"
        aria-modal="false"
        aria-labelledby="nz-chat-title"
        hidden={!open}
      >
        <div className="nz-chat-head">
          <img src="/images/icon.webp" alt="" width={36} height={36} />
          <div>
            <p id="nz-chat-title" className="nz-chat-title">{t.chat.title}</p>
            <p className={`nz-chat-status is-${status}${agents > 0 && status === 'open' ? ' has-agents' : ''}`}>{statusText}</p>
          </div>
          <button type="button" className="nz-chat-x" onClick={() => setOpen(false)} aria-label={t.chat.close}>
            <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M4 4l10 10M14 4 4 14" stroke="currentColor" strokeWidth="2" /></svg>
          </button>
        </div>

        <div className="nz-chat-body" ref={listRef} aria-live="polite">
          {stage === 'form' ? (
            <form className="nz-chat-profile nz-chat-start" onSubmit={startChat} noValidate>
              <p className="nz-chat-profile-title">{t.chat.formTitle}</p>
              <p>{t.chat.formBody}</p>
              <label>
                <span>{t.chat.formName} *</span>
                <input ref={nameRef} {...field('name')} autoComplete="name" required aria-invalid={!!errors.name} maxLength={80} />
                {errors.name && <em className="nz-chat-error">{errors.name}</em>}
              </label>
              <label>
                <span>{t.chat.formPhone} *</span>
                <input {...field('phone')} type="tel" autoComplete="tel" dir="ltr" placeholder="+971" required aria-invalid={!!errors.phone} maxLength={30} />
                {errors.phone && <em className="nz-chat-error">{errors.phone}</em>}
              </label>
              <label>
                <span>{t.chat.formEmail}</span>
                <input {...field('email')} type="email" autoComplete="email" dir="ltr" aria-invalid={!!errors.email} maxLength={120} />
                {errors.email && <em className="nz-chat-error">{errors.email}</em>}
              </label>
              <div className="nz-chat-field">
                <span id="nz-chat-clinic-label">{t.chat.formClinic}</span>
                <Select
                  value={form.clinic}
                  onChange={(v) => setForm((f) => ({ ...f, clinic: v }))}
                  aria-labelledby="nz-chat-clinic-label"
                  options={[
                    { value: '', label: t.chat.formAnyClinic },
                    ...clinicOptions.map((c) => ({ value: c.area.en, label: c.area[lang] || c.area.en })),
                  ]}
                />
              </div>
              <label>
                <span>{t.chat.formMessage}</span>
                <textarea {...field('message')} rows={2} dir="auto" maxLength={2000} />
              </label>
              <button type="submit" className="nz-btn nz-btn-primary nz-btn-block" disabled={status === 'offline'}>{t.chat.formStart}</button>
              <p className="nz-chat-privacy">{t.chat.formPrivacy}</p>
            </form>
          ) : (
            <>
              {messages.map((m, i) => m.kind === 'closed' ? (
                m.id === closedCard ? (
                  <div key={m.id} className="nz-chat-closed" role="status">
                    <span className="nz-chat-closed-icon" aria-hidden="true">
                      <svg width="22" height="22" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
                    </span>
                    <p className="nz-chat-closed-title">{t.chat.closedTitle}</p>
                    <p className="nz-chat-closed-body">{t.chat.closedBody}</p>
                    <button type="button" className="nz-btn nz-btn-primary nz-btn-block" onClick={startNew} disabled={status !== 'open'}>
                      {t.chat.closedNew}
                    </button>
                    <div className="nz-chat-closed-grid">
                      <a href="#booking" onClick={() => setOpen(false)}>
                        <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15" rx="2.5" fill="none" stroke="currentColor" strokeWidth="1.8" /><path d="M3.5 10h17M8 3v4M16 3v4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
                        {t.chat.closedBook}
                      </a>
                      <a href={`tel:${CLINIC_PHONE}`}>
                        <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 3.5h3l1.5 4-2 1.3a11 11 0 0 0 6.1 6.1l1.3-2 4 1.5v3a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.6 5.7a2 2 0 0 1 2-2.2z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" /></svg>
                        {t.chat.closedCall}
                      </a>
                      <a href={`https://wa.me/${CLINIC_WHATSAPP}`} target="_blank" rel="noopener noreferrer">
                        <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5a8.5 8.5 0 0 0-7.3 12.8L3.5 20.5l4.3-1.1A8.5 8.5 0 1 0 12 3.5z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" /><path d="M9 8.5c0 3.5 3 6.5 6.5 6.5l1-1.6-2-1-1 .8a5 5 0 0 1-2.7-2.7l.8-1-1-2z" fill="currentColor" /></svg>
                        {t.chat.closedWhatsapp}
                      </a>
                    </div>
                  </div>
                ) : (
                  <div key={m.id} className="nz-chat-divider" role="separator"><span>{t.chat.closedTitle}</span></div>
                )
              ) : (
                <div key={m.id} className={`nz-msg is-${m.from}${m.kind === 'booking_request' ? ' is-booking' : ''}${m.kind === 'booking_confirmed' ? ' is-confirmed' : ''}${m.kind === 'booking_cancelled' ? ' is-cancelled' : ''}${m.id === bookingOpen ? ' has-picker' : ''}`}>
                  {m.from !== 'visitor' && <span className="nz-msg-who">{who(m.from)}</span>}
                  <p dir="auto">{m.text}</p>
                  {m.id === bookingOpen && (
                    <>
                      <ChatBookingPicker lang={lang} t={t} disabled={status !== 'open'} onSubmit={requestBooking} />
                      {bookingError && <p className="nz-book-error" role="alert">{t.chat.bookError}</p>}
                    </>
                  )}
                  <time dateTime={m.at}>
                    {new Date(m.at).toLocaleTimeString(lang, { hour: '2-digit', minute: '2-digit' })}
                    {i === lastVisitorIdx && adminReadAt && adminReadAt >= m.at && <span className="nz-msg-seen"> · {t.chat.seen}</span>}
                  </time>
                </div>
              ))}

              {typing && (
                <div className="nz-msg is-typing" aria-label={t.chat.typing}>
                  <span /><span /><span />
                </div>
              )}

              {chips && status === 'open' && (
                <div className="nz-chat-chips">
                  {chips.map((c) => (
                    <button key={c.id} type="button" onClick={() => quickReply(c.id)}>{c.label}</button>
                  ))}
                </div>
              )}
            </>
          )}

          {status === 'offline' && (
            <div className="nz-chat-offline" role="alert">
              <p>{t.chat.offline}</p>
              <button type="button" className="nz-btn nz-btn-ghost" onClick={retry}>{t.chat.retry}</button>
            </div>
          )}
        </div>

        {stage === 'chat' && !closedCard && (
          <form className="nz-chat-compose" onSubmit={submit}>
            <textarea
              ref={inputRef}
              rows={1}
              value={text}
              dir="auto"
              maxLength={2000}
              placeholder={t.chat.placeholder}
              aria-label={t.chat.placeholder}
              onChange={(e) => onType(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  submit();
                }
              }}
              disabled={status !== 'open'}
            />
            <button type="submit" aria-label={t.chat.send} disabled={status !== 'open' || !text.trim()}>
              <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" className="nz-send-icon">
                <path d="M4 12 20 4l-6 16-2.5-6.5L4 12z" fill="currentColor" />
              </svg>
            </button>
          </form>
        )}
      </div>

      <button
        type="button"
        className={`nz-chat-launch${open ? ' is-open' : ''}`}
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label={open ? t.chat.close : t.chat.open}
      >
        {open ? (
          <svg width="22" height="22" viewBox="0 0 18 18" aria-hidden="true"><path d="M4 4l10 10M14 4 4 14" stroke="currentColor" strokeWidth="2" /></svg>
        ) : (
          <>
            <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.5 4v-4h0A1.5 1.5 0 0 1 4 14.5z" fill="currentColor" />
            </svg>
            <span className="nz-chat-launch-label">{t.chat.open}</span>
          </>
        )}
        {unread > 0 && !open && <span className="nz-chat-badge" aria-label={t.chat.newMessage}>{unread}</span>}
      </button>
    </div>
  );
}
