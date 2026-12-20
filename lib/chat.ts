/**
 * Shared settings for the live chat (website widget + /crm staff console).
 * The chat API runs inside the website itself (app/api/chat, app/api/admin → server/chat/), so by default
 * it uses the page's own address. NEXT_PUBLIC_CHAT_URL is only needed to point at a different host.
 */
function defaultUrl() {
  if (typeof window !== 'undefined') return window.location.origin;
  return '';
}
export const CHAT_URL = (process.env.NEXT_PUBLIC_CHAT_URL || defaultUrl()).replace(/\/$/, '');

export type ChatFrom = 'visitor' | 'bot' | 'admin';
export type ChatQuickReply = { id: string; label: string };
export type ChatMessage = {
  id: string;
  from: ChatFrom;
  text: string;
  at: string;
  /** What staff typed, when it was translated before sending. Shown in the console only. */
  original?: string;
  /** Staff username, on messages from the team. */
  by?: string;
  /** Page the visitor was on when they sent it. */
  page?: string;
  quickReplies?: ChatQuickReply[];
  /**
   * 'closed': notice sent when staff close the chat (card with options).
   * 'booking': assistant asks for a day and time (the widget shows a picker).
   * 'booking_request': the visitor's chosen slot (details in `booking`).
   * 'booking_confirmed' / 'booking_cancelled': staff confirmed or cancelled it (details in `booking`).
   */
  kind?: 'closed' | 'booking' | 'booking_request' | 'booking_confirmed' | 'booking_cancelled';
  booking?: { date: string; time: string; service?: string };
  /** With 'booking_request' from the "team is offline" form: everything the visitor filled in. */
  details?: ChatProfile & { message?: string };
};
export type ChatProfile = { name: string; phone: string; email: string; clinic: string };

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type ChatFrame = any;

type Poll = { cursor: number; events: { id: string; frame: ChatFrame }[]; frames: ChatFrame[] };

/**
 * A live link to the chat API that behaves like a WebSocket (onopen / onmessage / onclose / send / close),
 * built on plain HTTP so it works on Vercel: frames are POSTed, and news is fetched every few seconds
 * (faster while `fast` is on and the tab is visible, slower in the background).
 *
 * Close codes: 4001 = not signed in (staff), 4000 = bad request, 1006 = can't reach the server, 1000 = closed by us.
 */
export class ChatLink {
  static CONNECTING = 0;
  static OPEN = 1;
  static CLOSED = 3;

  readyState = ChatLink.CONNECTING;
  onopen: (() => void) | null = null;
  onmessage: ((frame: ChatFrame) => void) | null = null;
  onclose: ((ev: { code: number }) => void) | null = null;
  /** Check every 2.5 s (true) or every 8 s (false) while the tab is visible. */
  fast = true;

  private since = 0;
  private lastOk = 0;
  private failures = 0;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private polling = false;
  private again = false;
  private quick = 0; // a few quick checks after sending, to pick up the replies
  private seen = new Map<string, true>();
  private sending: Promise<unknown> = Promise.resolve();

  constructor(
    private url: string,
    private query: () => Record<string, string> = () => ({}),
    private headers: Record<string, string> = {},
  ) {
    document.addEventListener('visibilitychange', this.onVisible);
    void this.poll();
  }

  private href(extra: Record<string, string> = {}) {
    const q = new URLSearchParams({ ...this.query(), ...extra });
    return `${this.url}?${q}`;
  }

  private onVisible = () => {
    if (document.visibilityState === 'visible' && this.readyState === ChatLink.OPEN) this.pollNow();
  };

  private schedule() {
    clearTimeout(this.timer);
    if (this.readyState === ChatLink.CLOSED) return;
    let delay = document.visibilityState === 'visible' ? (this.fast ? 2500 : 8000) : 20000;
    if (this.quick > 0) {
      this.quick -= 1;
      delay = 1000;
    }
    if (this.failures) delay = Math.min(2000 * 2 ** this.failures, 30000);
    this.timer = setTimeout(() => void this.poll(), delay);
  }

  /** Check for news right away (or as soon as the check in progress ends). */
  pollNow() {
    if (this.polling) this.again = true;
    else void this.poll();
  }

  private async poll() {
    if (this.readyState === ChatLink.CLOSED) return;
    this.polling = true;
    clearTimeout(this.timer);
    // Asleep for a while (events are only kept 10 minutes): start over with a full refresh.
    if (this.since && Date.now() - this.lastOk > 5 * 60_000) this.since = 0;
    try {
      const res = await fetch(this.href(this.since ? { since: String(this.since) } : {}), { headers: this.headers, cache: 'no-store' });
      if (this.readyState === ChatLink.CLOSED) return;
      if (res.status === 401) return this.finish(4001);
      if (res.status === 400) return this.finish(4000);
      if (!res.ok) throw new Error(String(res.status));
      const data = (await res.json()) as Poll;
      if (this.readyState === ChatLink.CLOSED) return;
      const first = this.readyState === ChatLink.CONNECTING;
      this.since = data.cursor;
      this.lastOk = Date.now();
      this.failures = 0;
      if (first) {
        this.readyState = ChatLink.OPEN;
        this.onopen?.();
      }
      for (const e of data.events || []) {
        if (this.seen.has(e.id)) continue;
        this.seen.set(e.id, true);
        this.emit(e.frame);
      }
      if (this.seen.size > 2000) [...this.seen.keys()].slice(0, 1000).forEach((k) => this.seen.delete(k));
      (data.frames || []).forEach((f) => this.emit(f));
    } catch {
      if (this.readyState === ChatLink.CLOSED) return;
      // Can't reach the server: give up at once on the first try, after a few tries later on.
      this.failures += 1;
      if (this.readyState === ChatLink.CONNECTING || this.failures > 4) return this.finish(1006);
    } finally {
      this.polling = false;
    }
    if (this.again) {
      this.again = false;
      void this.poll();
    } else this.schedule();
  }

  private emit(frame: ChatFrame) {
    try {
      this.onmessage?.(frame);
    } catch (e) {
      console.error('[chat]', e);
    }
  }

  /** Sends a frame (in order). Replies meant only for this browser come back through onmessage. */
  send(frame: object) {
    if (this.readyState !== ChatLink.OPEN) return false;
    this.sending = this.sending.then(async () => {
      try {
        const res = await fetch(this.href(), {
          method: 'POST',
          headers: { ...this.headers, 'Content-Type': 'application/json' },
          body: JSON.stringify({ frame }),
        });
        if (res.status === 401) return this.finish(4001);
        const data = res.ok ? await res.json() : null;
        (data?.frames || []).forEach((f: ChatFrame) => this.emit(f));
      } catch {
        /* the next check will notice if the server is gone */
      }
      const type = (frame as { type?: string }).type;
      if (type !== 'typing' && type !== 'read') {
        this.quick = 2;
        this.pollNow();
      }
    });
    return true;
  }

  private finish(code: number) {
    if (this.readyState === ChatLink.CLOSED) return;
    this.readyState = ChatLink.CLOSED;
    clearTimeout(this.timer);
    document.removeEventListener('visibilitychange', this.onVisible);
    setTimeout(() => this.onclose?.({ code }), 0);
  }

  close() {
    this.finish(1000);
  }
}
