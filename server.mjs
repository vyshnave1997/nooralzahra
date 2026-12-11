// One Node server for everything: the Next.js website, the /crm console, and the live chat
// (REST under /api/admin/*, WebSocket at /ws). Both use the same MongoDB.
//
//   npm run dev     development (hot reload)
//   npm run build   then
//   npm start       production
//
// Settings: .env.local (template: .env.example). PORT defaults to 3000.

import http from 'node:http';
import os from 'node:os';
import nextEnv from '@next/env';
import next from 'next';

const dev = !process.argv.includes('--prod');
if (!dev) process.env.NODE_ENV = 'production';

// Load .env.local / .env before the chat module reads process.env.
nextEnv.loadEnvConfig(process.cwd(), dev);

const port = Number(process.env.PORT) || 3000;
const hostname = process.env.HOST || '0.0.0.0';

const chat = await import('./server/chat/index.mjs');
// Turbopack by default, like `next dev`; pass --webpack to use webpack instead.
const app = next({ dev, port, hostname: 'localhost', ...(process.argv.includes('--webpack') ? { webpack: true } : {}) });
const handleNext = app.getRequestHandler();

// ---- terminal output ----
const color = process.stdout.isTTY && !process.env.NO_COLOR;
const paint = (code) => (t) => (color ? `\x1b[${code}m${t}\x1b[0m` : String(t));
const bold = paint('1'), dim = paint('2'), teal = paint('36'), green = paint('32'), yellow = paint('33'), red = paint('31');

/** This computer's addresses on the local network (to open the site from a phone on the same Wi-Fi). */
function networkIps() {
  // Skip virtual adapters (WSL, Hyper-V, Docker, VirtualBox, VMware): phones can't reach those.
  const virtual = /vethernet|wsl|hyper-v|docker|virtualbox|vmware|vbox|loopback|tailscale|zerotier/i;
  return Object.entries(os.networkInterfaces())
    .filter(([name]) => !virtual.test(name))
    .flatMap(([, list]) => list || [])
    .filter((a) => a.family === 'IPv4' && !a.internal && !a.address.startsWith('169.254.'))
    .map((a) => a.address);
}

console.log(dim('\n  Starting…'));
let info;
try {
  [, info] = await Promise.all([app.prepare(), chat.startChat()]);
} catch (e) {
  console.error(`\n  ${red('✗')}  Could not start: ${e.message}\n`);
  process.exit(1);
}

function banner() {
  const row = (icon, label, value) => console.log(`  ${icon}  ${label.padEnd(9)} ${value}`);
  const url = (host, path = '') => teal(`http://${host}:${bold(port)}${path}`);
  console.log(`\n  ${bold(teal('Noor Alzahra'))}  ${dim(dev ? 'development' : 'production')}\n`);
  row(teal('➜'), 'Website', url('localhost'));
  const ips = hostname === '0.0.0.0' ? networkIps() : [];
  ips.forEach((ip, i) => row(teal('➜'), i ? '' : 'Network', url(ip)));
  if (!ips.length) row(dim('➜'), 'Network', dim('not available'));
  row(teal('➜'), 'CRM', url('localhost', '/crm'));
  console.log('');
  row(green('✓'), 'Database', `${info.db} ${dim('·')} ${info.chats} ${info.chats === 1 ? 'chat' : 'chats'}`);
  if (info.seeded) row(yellow('!'), 'Account', `created owner "${info.seeded}", sign in at /crm and change the password`);
  if (!info.origins.length) row(dev ? dim('·') : yellow('!'), 'Origins', dim('any site allowed (set ALLOWED_ORIGINS before going live)'));
  console.log(dim('\n  Press Ctrl+C to stop.\n'));
}

const server = http.createServer((req, res) => {
  if (chat.handleRequest(req, res)) return;
  handleNext(req, res);
});

// /ws is the chat; every other upgrade (e.g. Next's hot-reload socket in dev) goes to Next.
const nextUpgrade = typeof app.getUpgradeHandler === 'function' ? app.getUpgradeHandler() : null;
server.on('upgrade', (req, socket, head) => {
  if (chat.handleUpgrade(req, socket, head)) return;
  if (nextUpgrade) return nextUpgrade(req, socket, head);
  socket.destroy();
});

server.on('error', (e) => {
  if (e.code === 'EADDRINUSE') console.error(`\n  ${red('✗')}  Port ${port} is already in use. Stop the other server (or set PORT in .env.local) and try again.\n`);
  else console.error(`\n  ${red('✗')}  ${e.message}\n`);
  process.exit(1);
});
server.listen(port, hostname, banner);

async function shutdown() {
  console.log(dim('\n  Stopping…'));
  server.close();
  await chat.stopChat();
  process.exit(0);
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
