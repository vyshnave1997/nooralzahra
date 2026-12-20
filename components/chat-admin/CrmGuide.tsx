'use client';

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';

/**
 * Guidance for the staff console: a step-by-step tour and the Help center.
 * The tour opens by itself the first time an account signs in on a device. "Seen" is kept in that browser, so a new
 * computer or phone shows it again. It can be replayed from the Help center at any time.
 */
export type ConsoleViewName = 'dashboard' | 'chats' | 'contacts' | 'appointments' | 'staff' | 'settings';

export type TourDemo = 'staff' | 'chat' | 'details';

const seenKey = (username: string) => `noor-crm-tour:${username}`;
export function tourSeen(username: string) {
  try { return window.localStorage.getItem(seenKey(username)) === '1'; } catch { return true; }
}
export function markTourSeen(username: string) {
  try { window.localStorage.setItem(seenKey(username), '1'); } catch { /* private mode: it will show again */ }
}

type Step = { view?: ConsoleViewName; target?: string; title: string; body: string; tips?: string[]; owner?: boolean; staff?: boolean; /** Part of "How to create staff". */ create?: boolean; /** Only for someone still on the default password. */ password?: boolean; /** Shows example content for this step: the add-staff form, or a made-up chat without / with the details panel. */ demo?: TourDemo };

const STEPS: Step[] = [
  {
    view: 'dashboard', title: 'Welcome!',
    body: 'This is where you answer website visitors and look after appointments. Let’s take a quick look around. You can skip it and watch it later.',
  },
  {
    view: 'dashboard', target: '.ca-nav-main', title: 'The menu',
    body: 'Move between sections here. An orange number means something is waiting for you.',
  },
  {
    view: 'dashboard', target: '.ca-kpis', title: 'Dashboard: start here',
    body: 'These boxes show what to do today. Click a box to open it.',
  },
  {
    view: 'dashboard', target: '.ca-branch', title: 'Choose a branch', owner: true,
    body: 'You can see all branches. Pick one to see only that branch.',
  },
  {
    view: 'chats', target: '.ca-list', title: 'Inbox: all messages',
    body: 'Website chats, booking forms and contact forms all arrive here. Click one to open it, or click “Accept” on a booking form to confirm the visit.',
  },
  {
    view: 'chats', target: '.ca-compose', title: 'Answer a visitor', demo: 'chat',
    body: 'This is an example chat. Type here and press Enter to reply. Try to answer within 2 minutes.',
  },
  {
    view: 'chats', target: '.ca-translate', title: 'Translate', demo: 'chat',
    body: 'Choose the language you want to read, and the language your replies are sent in. For example, type in English and send in Arabic.',
  },
  {
    view: 'chats', target: '.ca-messages .ca-book', title: 'Appointment request', demo: 'chat',
    body: 'Confirm the appointment, change the time or cancel it here. The visitor is told in the chat.',
  },
  {
    view: 'chats', target: '.ca-details', title: 'Visitor details', demo: 'details',
    body: 'Call, WhatsApp or email the visitor, and write notes only staff can see. Click ✕ to close this panel.',
  },
  {
    view: 'contacts', target: '.ca-table-wrap', title: 'Customers',
    body: 'Everyone who chats or fills in a form is saved here. Click a name to see everything about them.',
  },
  {
    view: 'appointments', target: '.ca-tabset', title: 'Appointments',
    body: 'All visits, day by day. New requests are marked “To confirm”. Click one to open it.',
  },
  {
    view: 'staff', target: '.ca-add-btn', title: 'Add staff: click here', owner: true, create: true,
    body: 'To give someone a login, click “Add staff”. The next steps show an example. Nothing is saved.',
  },
  {
    view: 'staff', target: '.ca-sf-branch', title: 'Add staff: pick the branch', owner: true, create: true, demo: 'staff',
    body: 'They will see only the chats, customers and appointments of this branch, and anything you assign to them.',
  },
  {
    view: 'staff', target: '.ca-sf-login', title: 'Add staff: type their email', owner: true, create: true, demo: 'staff',
    body: 'They sign in with this email. The first password is password123.',
  },
  {
    view: 'staff', target: '.ca-sf-save', title: 'Add staff: save', owner: true, create: true, demo: 'staff',
    body: 'Click “Create account”, then tell them their email and password. They are asked to choose their own password after signing in.',
  },
  {
    view: 'staff', target: '.ca-team-grid', title: 'Your team', owner: true, create: true,
    body: 'Click a person to see their dashboard. If they forget their password, reset it here.',
  },
  {
    view: 'staff', target: '.ca-team-grid', title: 'Your team', staff: true,
    body: 'See who is online and which branch they work for.',
  },
  {
    view: 'dashboard', target: '.ca-sound', title: 'Sound',
    body: 'You hear a sound and see a popup when a message arrives. Click the bell to change the sound or turn it off.',
  },
  {
    view: 'settings', target: '.ca-set-backup', title: 'Backup', owner: true,
    body: 'Save all chats and customers to a file, or bring them back from one. Only the admin can do this.',
  },
  {
    view: 'dashboard', target: '.ca-help-btn, .ca-top-help', title: 'Need help?',
    body: 'Click here for answers, or to see this tour again. That’s all!',
  },
  {
    view: 'settings', target: '.ca-set-password', title: 'One last thing: your password', password: true,
    body: 'You are using the first password, which other people may know. Please choose your own now.',
  },
];

const PAD = 6;
const CARD_W = 360;

export function Tour({ only, owner, defaultPassword, onPassword, setDemo, setView, onClose }: { only: 'all' | 'staff'; owner: boolean; /** They still use the password the owner gave them: the tour ends by asking them to change it. */ defaultPassword: boolean; onPassword: () => void; setDemo: (demo: TourDemo | null) => void; setView: (v: ConsoleViewName) => void; onClose: () => void }) {
  const steps = useMemo(() => STEPS.filter((s) => (owner ? !s.staff : !s.owner) && (only === 'all' || s.create) && (defaultPassword || !s.password)), [owner, only, defaultPassword]);
  const [i, setI] = useState(0);
  const [pos, setPos] = useState<{ box: { top: number; left: number; width: number; height: number } | null; card: React.CSSProperties }>({ box: null, card: {} });
  const cardRef = useRef<HTMLDivElement>(null);
  const step = steps[i];

  const measure = useCallback(() => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const card = cardRef.current;
    const w = Math.min(CARD_W, vw - 24);
    const h = card?.offsetHeight || 240;
    const center = { top: Math.max(12, (vh - h) / 2), left: (vw - w) / 2, width: w };
    const el = step.target ? [...document.querySelectorAll<HTMLElement>(step.target)].find((x) => x.offsetWidth > 0 && x.offsetHeight > 0) : null;
    if (!el) return setPos({ box: null, card: center });
    const r = el.getBoundingClientRect();
    const top = Math.max(4, r.top - PAD);
    const left = Math.max(4, r.left - PAD);
    const box = { top, left, width: Math.min(vw - 4, r.right + PAD) - left, height: Math.min(vh - 4, r.bottom + PAD) - top };
    const clampX = (x: number) => Math.min(Math.max(12, x), vw - w - 12);
    const clampY = (y: number) => Math.min(Math.max(12, y), vh - h - 12);
    const gap = 14;
    let place: { top: number; left: number };
    if (box.top + box.height + gap + h < vh) place = { top: box.top + box.height + gap, left: clampX(box.left) };
    else if (box.left + box.width + gap + w < vw) place = { top: clampY(box.top + 40), left: box.left + box.width + gap };
    else if (box.top - gap - h > 0) place = { top: box.top - gap - h, left: clampX(box.left) };
    else if (box.left - gap - w > 0) place = { top: clampY(box.top + 40), left: box.left - gap - w };
    else place = { top: vh - h - 12, left: (vw - w) / 2 }; // fills the screen (phones): sit at the bottom
    setPos({ box, card: { ...place, width: w } });
  }, [step]);

  useEffect(() => {
    if (step.view) setView(step.view);
    setDemo(step.demo || null);
  }, [step, setView, setDemo]);

  // The section may only just have opened: measure now, and again once it has settled.
  useLayoutEffect(() => {
    measure(); // eslint-disable-line react-hooks/set-state-in-effect
    const ids = [60, 300].map((ms) => setTimeout(() => {
      // Further down the page (phones): bring it into view first.
      const el = step.target ? [...document.querySelectorAll<HTMLElement>(step.target)].find((x) => x.offsetWidth > 0) : null;
      const r = el?.getBoundingClientRect();
      if (r && (r.top < 0 || r.top > window.innerHeight - 200)) el!.scrollIntoView({ block: 'center' });
      measure();
    }, ms));
    window.addEventListener('resize', measure);
    return () => {
      ids.forEach(clearTimeout);
      window.removeEventListener('resize', measure);
    };
  }, [measure, step]);

  const last = i === steps.length - 1;
  const next = () => (last ? onClose() : setI(i + 1));
  const back = () => setI(Math.max(0, i - 1));
  const keys = useRef({ next, back, onClose });
  useEffect(() => {
    keys.current = { next, back, onClose };
  });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') keys.current.onClose();
      if (e.key === 'ArrowRight') keys.current.next();
      if (e.key === 'ArrowLeft') keys.current.back();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);
  useEffect(() => {
    cardRef.current?.querySelector<HTMLButtonElement>('.ca-btn-primary')?.focus({ preventScroll: true });
  }, [i]);

  return (
    <div className={`ca-tour${pos.box ? '' : ' is-plain'}`}>
      {pos.box && <div className="ca-tour-box" style={pos.box} />}
      <div className="ca-tour-card" ref={cardRef} style={pos.card} role="dialog" aria-modal="true" aria-labelledby="ca-tour-title" aria-describedby="ca-tour-body">
        <div className="ca-tour-top">
          <span>Step {i + 1} of {steps.length}</span>
          {!last && <button type="button" className="ca-link" onClick={() => (steps[steps.length - 1].password ? setI(steps.length - 1) : onClose())}>{only === 'all' ? 'Skip tour' : 'Close'}</button>}
        </div>
        <div className="ca-tour-bar" aria-hidden="true"><i style={{ width: `${((i + 1) / steps.length) * 100}%` }} /></div>
        <h2 id="ca-tour-title">{step.title}</h2>
        <p id="ca-tour-body">{step.body}</p>
        {step.tips && <ul>{step.tips.map((t) => <li key={t}>{t}</li>)}</ul>}
        <div className="ca-tour-actions">
          {i > 0 && <button type="button" className="ca-btn ca-btn-ghost ca-btn-sm" onClick={back}>Back</button>}
          {step.password && <button type="button" className="ca-btn ca-btn-ghost ca-btn-sm" onClick={onClose}>Later</button>}
          <button type="button" className="ca-btn ca-btn-primary ca-btn-sm" onClick={step.password ? onPassword : next}>{step.password ? 'Change it now' : i === 0 && only === 'all' ? 'Start the tour' : last ? 'Finish' : 'Next'}</button>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- help center
const HELP: { group: string; items: { q: string; a: string[]; owner?: boolean }[] }[] = [
  {
    group: 'Inbox',
    items: [
      { q: 'How do I answer a visitor?', a: ['Open Inbox and click the conversation.', 'Type in the box at the bottom and press Enter. Shift + Enter starts a new line.', 'Once you reply, the assistant stops answering in that chat.'] },
      { q: 'What does the visitor see when nobody answers?', a: ['If nobody from the branch is online, the chat shows a full form straight away: name, phone, email, branch, treatment, date and time.', 'If staff are online but nobody replies within 2 minutes, the same form opens so you still get all the details.', 'The answers arrive in the chat, in Customers and in Appointments.'] },
      { q: 'Who sees what?', a: ['Staff see the chats, customers and appointments of their own branch, plus anything assigned to them by name.', 'The admin sees every branch, including customers who didn’t choose one. Open such a customer and set the branch to hand them over.'] },
      { q: 'How do I translate a chat?', a: ['Above the messages, choose a language under “Show messages in”. Every message is shown in it, with the original below.', 'Under “Send my replies in”, choose the visitor’s language. Type in English, press Enter, and they receive it in Arabic, for example.', 'A translation can contain mistakes. Keep sentences short, and confirm medical details by phone.'] },
      { q: 'Where do the booking and contact forms arrive?', a: ['At the top of the Inbox under “Website forms”, with a sound. Click one to open the customer, then call, email or write to them.', 'Booking forms have an “Accept” button. It confirms the appointment and moves it to your calendar. To pick another time or decline, click the form to open the customer.', 'Click “Mark as done” when you have dealt with it. The customer stays in Customers.'] },
      { q: 'What are quick replies?', a: ['Click the lightning button next to the message box and pick a ready-made answer.', 'To add your own, type it in the message box, open quick replies and save it. Quick replies are kept in this browser.'] },
      { q: 'What is Auto-reply?', owner: true, a: ['The assistant answers common questions until a staff member replies, in the visitor’s language.', 'It knows about: opening hours, branches, phone numbers, prices, insurance, payment, tooth pain, children, cleaning, fillings, root canals, extractions, implants, whitening, veneers, braces, the family doctor, blood tests, doctors, and booking or changing an appointment.', 'When it doesn’t know the answer, it passes the question to the team.', 'Turning it off affects every branch.'] },
    ],
  },
  {
    group: 'Appointments',
    items: [
      { q: 'How do I confirm or move an appointment?', a: ['Open the chat with the request and use the card: Confirm, Change time or Cancel.', 'You can do the same from the person’s page in Customers.', 'The visitor gets the update in the chat, in their own language.'] },
      { q: 'Where are all the open requests?', a: ['Open Appointments and choose “To confirm”, or use the Bookings filter in the Inbox.'] },
    ],
  },
  {
    group: 'Customers',
    items: [
      { q: 'What do the statuses mean?', a: ['New: nobody has called them yet. Contacted: you spoke or wrote to them. Booked: the appointment is confirmed. Visited: they came in. Lost: not interested.'] },
      { q: 'How do follow-ups work?', a: ['Open a customer and set a follow-up date. On that day they are counted under Follow-ups due.'] },
      { q: 'How do I add someone who phoned or walked in?', a: ['Go to Customers, click “Add customer”, fill in what you know and save.'] },
      { q: 'How do I export to Excel?', a: ['In Customers, Appointments or the Inbox, set the filters you want and click Export. The file holds exactly the rows shown.', 'The admin can save and restore a full backup of all chats under Settings.'] },
    ],
  },
  {
    group: 'Account and alerts',
    items: [
      { q: 'How do I change my password?', a: ['Open Settings, or click your name at the top right, then “Change my password”.', 'Type the new one and save. Use at least 8 characters. Your other devices are signed out.'] },
      { q: 'I don’t hear a sound for new messages', a: ['Click the bell at the top: check that sound is on and the volume is up, and that your device isn’t muted.', 'After reloading the page, click anywhere once. Browsers block sound until you do.', 'Keep the console open in a tab. Alerts in Settings help too.'] },
      { q: 'How do I change the sound or its volume?', a: ['Click the bell at the top, or open Settings. There are five sounds; click one to hear it.'] },
      { q: 'How do I put the CRM on my phone?', a: ['Open this page in your phone’s browser and tap “Install app”.', 'On iPhone, open it in Safari, tap the Share button and choose “Add to Home Screen”.'] },
      { q: 'How do I add a staff account?', owner: true, a: ['Go to Staff and click “Add staff”, then choose their branch and type their email address. They sign in with that email.', 'Share the default password with them. The password is password123 unless you change it.', 'The console asks them to change it after the first sign-in, and again at every sign-in until they do. Cards marked “Default password” still have to.'] },
      { q: 'How do I see how a staff member is doing?', owner: true, a: ['Go to Staff and click their name or “View dashboard”. You see their chats, customers and follow-ups, and the same dashboard they see.'] },
      { q: 'A staff member forgot their password', owner: true, a: ['Go to Staff and click “Reset password” on their card or dashboard. They are signed out and can sign in with the default password again.'] },
      { q: 'I forgot my email or password', a: ['Ask the admin. They see your email in the Staff section and can reset your password there.', 'After 6 wrong tries you have to wait 15 minutes, unless the admin resets your password.'] },
    ],
  },
];

export function HelpCenter({ owner, onClose, onTour, onStaffTour }: { owner: boolean; onClose: () => void; onTour: () => void; onStaffTour: () => void }) {
  const [q, setQ] = useState('');
  const [open, setOpen] = useState('');
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  const term = q.trim().toLowerCase();
  const groups = HELP.map((g) => ({
    ...g,
    items: g.items.filter((x) => (owner || !x.owner) && (!term || `${x.q} ${x.a.join(' ')}`.toLowerCase().includes(term))),
  })).filter((g) => g.items.length);

  return (
    <div className="ca-help-back" onPointerDown={(e) => e.target === e.currentTarget && onClose()}>
      <aside className="ca-help" role="dialog" aria-modal="true" aria-label="Help center">
        <div className="ca-help-head">
          <h2>Help center</h2>
          <button type="button" className="ca-icon-btn" onClick={onClose} aria-label="Close help">
            <svg width="16" height="16" viewBox="0 0 18 18" aria-hidden="true"><path d="M4 4l10 10M14 4 4 14" stroke="currentColor" strokeWidth="2" /></svg>
          </button>
        </div>
        <button type="button" className="ca-help-tour" onClick={onTour}>
          <span><strong>Take the tour</strong><small>A step-by-step look at every section</small></span>
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </button>
        {owner && <button type="button" className="ca-link ca-help-how" onClick={onStaffTour}>Show me how to create staff</button>}
        <div className="ca-search ca-help-search">
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search help" aria-label="Search help" autoFocus />
        </div>
        <div className="ca-help-list">
          {groups.length === 0 && <p className="ca-muted">Nothing found. Try another word.</p>}
          {groups.map((g) => (
            <section key={g.group}>
              <h3>{g.group}</h3>
              {g.items.map((x) => {
                const on = open === x.q || (!!term && groups.length === 1 && g.items.length === 1);
                return (
                  <div key={x.q} className={`ca-help-item${on ? ' is-open' : ''}`}>
                    <button type="button" aria-expanded={on} onClick={() => setOpen(on ? '' : x.q)}>{x.q}<span aria-hidden="true">{on ? '−' : '+'}</span></button>
                    {on && x.a.map((p) => <p key={p}>{p}</p>)}
                  </div>
                );
              })}
            </section>
          ))}
        </div>
      </aside>
    </div>
  );
}
