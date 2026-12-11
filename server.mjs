// Local server: runs the Next.js site (which includes the /crm console and the live chat API in
// app/api/chat + app/api/admin) with a tidy start-up banner and this computer's network address.
// On Vercel this file isn't used; Vercel runs Next.js directly and the chat works the same way.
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

// Load .env.local / .env before anything reads process.env.
nextEnv.loadEnvConfig(process.cwd(), dev);

const port = Number(process.env.PORT) || 3000;
const hostname = process.env.HOST || '0.0.0.0';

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

/** Database check for the banner. The site still starts if MongoDB is unreachable. */
async function chatStatus() {
  try {
    const chat = await import('./server/chat/index.mjs');
    return { ok: true, ...(await chat.status()) };
  } catch (e) {
    return { ok: false, error: e.message };
  }
}

console.log(dim('\n  Starting…'));
let info;
try {
  [, info] = await Promise.all([app.prepare(), chatStatus()]);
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
  if (info.ok) {
    row(green('✓'), 'Database', `${info.db} ${dim('·')} ${info.chats} ${info.chats === 1 ? 'chat' : 'chats'}`);
    if (info.seeded) row(yellow('!'), 'Account', `created owner "${info.seeded}", sign in at /crm and change the password`);
  } else {
    row(red('✗'), 'Database', `${info.error} ${dim('(the chat and CRM won’t work until this is fixed)')}`);
  }
  console.log(dim('\n  Press Ctrl+C to stop.\n'));
}

const server = http.createServer((req, res) => handleNext(req, res));

// WebSocket upgrades (Next's hot-reload socket in development) go to Next.
const nextUpgrade = typeof app.getUpgradeHandler === 'function' ? app.getUpgradeHandler() : null;
server.on('upgrade', (req, socket, head) => {
  if (nextUpgrade) return nextUpgrade(req, socket, head);
  socket.destroy();
});

server.on('error', (e) => {
  if (e.code === 'EADDRINUSE') console.error(`\n  ${red('✗')}  Port ${port} is already in use. Stop the other server (or set PORT in .env.local) and try again.\n`);
  else console.error(`\n  ${red('✗')}  ${e.message}\n`);
  process.exit(1);
});
server.listen(port, hostname, banner);

function shutdown() {
  console.log(dim('\n  Stopping…'));
  server.close();
  process.exit(0);
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
