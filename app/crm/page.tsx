import type { Metadata } from 'next';
import ChatConsole from '@/components/chat-admin/ChatConsole';
import './chat-admin.css';

export const metadata: Metadata = {
  title: 'Chat & CRM · Noor Alzahra',
  robots: { index: false, follow: false },
  // Installable app, limited to /crm (see components/chat-admin/install.tsx).
  manifest: '/crm.webmanifest',
  appleWebApp: { capable: true, title: 'Noor CRM', statusBarStyle: 'default' },
  icons: { icon: '/icon.png', apple: '/crm-icons/apple.png' },
};

/** Staff console for the website chat. Sign-in and data come from the chat API in server/chat/ (same server). */
export default function ChatAdminPage() {
  return <ChatConsole />;
}
