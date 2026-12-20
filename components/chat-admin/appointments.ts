/** Appointment helpers shared by the chat thread and the Contacts tab. Times are clinic time (Dubai). */
export type Booking = { date: string; time: string; service?: string };

/** 10:00 … 22:00 every 30 minutes, the same slots as the visitor's picker. */
export const SLOTS = Array.from({ length: 25 }, (_, i) => {
  const mins = 10 * 60 + i * 30;
  return `${String(Math.floor(mins / 60)).padStart(2, '0')}:${mins % 60 ? '30' : '00'}`;
});

/** “04:00 PM” (older website bookings) as “16:00”. Anything else is returned unchanged. */
export const time24 = (t: string) => {
  const m = /^(\d{1,2}):(\d{2})\s*([AP])M$/i.exec((t || '').trim());
  return m ? `${String((+m[1] % 12) + (m[3].toUpperCase() === 'P' ? 12 : 0)).padStart(2, '0')}:${m[2]}` : t;
};

/** The website's booking form lets people leave the time or date open. */
const slotLabel24 = (t: string) => (!/^\d{2}:\d{2}$/.test(t) ? t || 'Any time' :
  new Date(`2000-01-01T${t}:00Z`).toLocaleTimeString('en-GB', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'UTC' }));
export const slotLabel = (t: string) => slotLabel24(time24(t));
export const bookingDay = (d: string) => (!/^\d{4}-\d{2}-\d{2}$/.test(d) ? d || 'Any day' :
  new Date(`${d}T12:00:00Z`).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' }));
export const bookingWhen = (b: Booking) => `${bookingDay(b.date)} · ${slotLabel(b.time)}`;
export const dubaiToday = () => new Date(Date.now() + 4 * 3600_000).toISOString().slice(0, 10);
