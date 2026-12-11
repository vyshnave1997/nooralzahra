/**
 * Shared settings for the live chat (website widget + /crm staff console).
 * The chat runs inside the website's own server (server.mjs + server/chat/), so by default
 * it uses the page's own address. NEXT_PUBLIC_CHAT_URL is only needed to point at a different host.
 */
function defaultUrl() {
  if (typeof window !== 'undefined') return window.location.origin;
  return '';
}
export const CHAT_URL = (process.env.NEXT_PUBLIC_CHAT_URL || defaultUrl()).replace(/\/$/, '');
export const CHAT_WS_URL = CHAT_URL.replace(/^http/, 'ws') + '/ws';

export type ChatFrom = 'visitor' | 'bot' | 'admin';
export type ChatQuickReply = { id: string; label: string };
export type ChatMessage = {
  id: string;
  from: ChatFrom;
  text: string;
  at: string;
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
};
export type ChatProfile = { name: string; phone: string; email: string; clinic: string };
