'use client';

import { useMemo, useState } from 'react';
import Select from '@/components/ui/Select';
import Chart, { COLORS, FONT, INK, LINE, MUTED, NEUTRAL, TOOLTIP } from './Chart';
import { STATUS, type Contact } from './CrmView';
import { BRANCHES, branchOf, dayTitle, isDue, timeLabel, type Appointment } from './shared';
import { dubaiToday } from './appointments';

/** First page of the console: what needs doing now, what is coming up and how things are going. */

const DAY = 86400_000;
const DUBAI_MS = 4 * 3600_000;
const dubaiDay = (iso: string) => new Date(Date.parse(iso) + DUBAI_MS).toISOString().slice(0, 10);
const short = (day: string) => new Date(`${day}T12:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });

export type WaitingChat = { id: string; name: string; text: string; ago: string; clinic: string; unread: number };

export default function Dashboard({
  name, head, extra, contacts, appointments, waiting, requests, openChats, branchStaff, showBranches, onInbox, onCustomers, onAppointments, onOpenChat, onOpenContact,
}: {
  name: string;
  /** Replace the greeting, and add something under it: used for a staff member's dashboard. */
  head?: React.ReactNode;
  extra?: React.ReactNode;
  contacts: Contact[];
  appointments: Appointment[];
  waiting: WaitingChat[];
  requests: number;
  /** Open chats, as their clinic names. */
  openChats: string[];
  /** Staff online, as their branch ('' = every branch). */
  branchStaff: string[];
  showBranches: boolean;
  onInbox: (filter: 'unread' | 'bookings') => void;
  onCustomers: (status: string) => void;
  onAppointments: () => void;
  onOpenChat: (id: string) => void;
  onOpenContact: (id: string) => void;
}) {
  const [days, setDays] = useState('30');
  const today = dubaiToday();
  const n = Number(days);

  const period = useMemo(() => {
    const end = Date.parse(`${today}T00:00:00Z`);
    const start = new Date(end - (n - 1) * DAY).toISOString().slice(0, 10);
    const before = new Date(end - (2 * n - 1) * DAY).toISOString().slice(0, 10);
    const perDay = new Map<string, number>();
    let previous = 0;
    const list: Contact[] = [];
    for (const c of contacts) {
      const d = dubaiDay(c.createdAt);
      if (d >= start) {
        list.push(c);
        perDay.set(d, (perDay.get(d) || 0) + 1);
      } else if (d >= before) previous += 1;
    }
    // One bar a day; a bar a week for the long view.
    const size = n > 31 ? 7 : 1;
    const bars = Array.from({ length: Math.ceil(n / size) }, (_, i) => {
      const from = new Date(end - (n - 1 - i * size) * DAY).toISOString().slice(0, 10);
      const keys = Array.from({ length: size }, (_x, k) => new Date(Date.parse(`${from}T00:00:00Z`) + k * DAY).toISOString().slice(0, 10)).filter((k) => k <= today);
      return {
        key: from,
        label: size === 1 ? short(from) : `${short(from)} – ${short(keys[keys.length - 1])}`,
        value: keys.reduce((sum, k) => sum + (perDay.get(k) || 0), 0),
        keys,
      };
    });
    return { list, previous, bars };
  }, [contacts, n, today]);

  const charts = useMemo(() => {
    const perBranch = [...BRANCHES.map((b, i) => ({ ...b, color: COLORS[i % COLORS.length] })), { value: '', label: 'No branch yet', color: NEUTRAL }];
    const on = (bar: { keys: string[] }, b?: string) => period.list.filter((c) => bar.keys.includes(dubaiDay(c.createdAt)) && (b === undefined || branchOf(c.clinic) === b)).length;
    const treatments = new Map<string, number>();
    for (const c of period.list) if (c.interest) treatments.set(c.interest, (treatments.get(c.interest) || 0) + 1);
    const from = (...keys: string[]) => period.list.filter((c) => keys.includes(c.source)).length;
    return {
      series: showBranches
        ? perBranch.map((b) => ({ name: b.label, color: b.color, data: period.bars.map((x) => on(x, b.value)) }))
        : [{ name: 'New customers', color: COLORS[0], data: period.bars.map((x) => x.value) }],
      status: STATUS.map((x) => ({ label: x.label, value: period.list.filter((c) => c.status === x.value).length })),
      treatments: [...treatments].sort((a, b) => b[1] - a[1]).slice(0, 6).map(([label, value]) => ({ label, value })),
      sources: [
        { label: 'Website chat', value: from('chat'), color: COLORS[0] },
        { label: 'Booking form', value: from('booking'), color: COLORS[1] },
        { label: 'Contact form', value: from('contact'), color: COLORS[2] },
        { label: 'Added by staff', value: from('manual', 'phone', 'walk-in'), color: COLORS[3] },
      ],
    };
  }, [period, showBranches]);

  const due = contacts.filter(isDue).length;
  const todays = appointments.filter((a) => a.date === today).length;
  const upcoming = appointments.filter((a) => a.date >= today);
  const diff = period.list.length - period.previous;
  const count = (fn: (c: Contact) => boolean) => period.list.filter(fn).length;

  return (
    <section className="ca-crm ca-dash">
      <div className="ca-crm-main">
        <div className="ca-crm-head">
          {head || <div>
            <h1>Hello, {name}</h1>
            <p className="ca-muted">{new Date(`${today}T12:00:00Z`).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' })}</p>
          </div>}
          <div className="ca-dash-range">
            <Select value={days} onChange={setDays} aria-label="Period" options={[{ value: '7', label: 'Last 7 days' }, { value: '30', label: 'Last 30 days' }, { value: '90', label: 'Last 90 days' }]} />
          </div>
        </div>

        {extra}

        <div className="ca-stats ca-kpis">
          <button type="button" onClick={() => onInbox('unread')} className={waiting.length ? 'is-alert' : ''}><span>Waiting for a reply</span><strong>{waiting.length}</strong><small>Open inbox</small></button>
          <button type="button" onClick={() => onInbox('bookings')}><span>Appointment requests</span><strong>{requests}</strong><small>To confirm</small></button>
          <button type="button" onClick={onAppointments}><span>Appointments today</span><strong>{todays}</strong><small>{upcoming.length} upcoming</small></button>
          <button type="button" onClick={() => onCustomers('followup')}><span>Follow-ups due</span><strong>{due}</strong><small>Call or message</small></button>
          <button type="button" onClick={() => onCustomers('all')}>
            <span>New customers</span><strong>{period.list.length}</strong>
            <small>{diff === 0 ? 'Same as' : `${Math.abs(diff)} ${diff > 0 ? 'more' : 'fewer'} than`} the {days} days before</small>
          </button>
        </div>

        <div className="ca-dash-grid">
          <div className="ca-panel is-wide">
            <div className="ca-panel-head"><h2>New customers</h2><span className="ca-muted ca-small">{n > 31 ? 'per week' : 'per day'}</span></div>
            <NewCustomers bars={period.bars} series={charts.series} />
          </div>
          <div className="ca-panel">
            <div className="ca-panel-head"><h2>Where they are now</h2><span className="ca-muted ca-small">last {days} days</span></div>
            <RankBars rows={charts.status} height={230} onPick={(i) => onCustomers(STATUS[i].value)} />
            <p className="ca-muted ca-small">Click a bar to see those customers.</p>
          </div>

          <div className="ca-panel">
            <div className="ca-panel-head"><h2>How they found you</h2><span className="ca-muted ca-small">last {days} days</span></div>
            {period.list.length ? <SourceRing rows={charts.sources} /> : <p className="ca-panel-empty">No new customers in this period.</p>}
          </div>
          <div className="ca-panel is-wide">
            <div className="ca-panel-head"><h2>Most wanted treatments</h2><span className="ca-muted ca-small">last {days} days</span></div>
            {charts.treatments.length ? <RankBars rows={charts.treatments} height={Math.max(110, charts.treatments.length * 38)} /> : <p className="ca-panel-empty">Nobody has chosen a treatment in this period.</p>}
          </div>

          <div className="ca-panel is-wide">
            <div className="ca-panel-head"><h2>Next appointments</h2><button type="button" className="ca-link" onClick={onAppointments}>See all</button></div>
            {upcoming.length === 0 ? <p className="ca-panel-empty">No upcoming appointments.</p> : (
              <ul className="ca-rows">
                {upcoming.slice(0, 6).map((a) => (
                  <li key={a.contact.id}>
                    <button type="button" onClick={() => onOpenContact(a.contact.id)}>
                      <span className="ca-rows-when"><strong>{timeLabel(a.time)}</strong><small>{dayTitle(a.date)}</small></span>
                      <span className="ca-rows-main"><strong dir="auto">{a.contact.name || a.contact.phone}</strong><small className="is-full">{[a.contact.interest || 'No treatment chosen', branchOf(a.contact.clinic) || 'No branch yet', a.contact.phone].filter(Boolean).join(' · ')}</small></span>
                      <span className={`ca-tag ${a.state === 'confirmed' ? 'ca-tag-ok' : 'ca-tag-book'}`}>{a.state === 'confirmed' ? 'Confirmed' : 'To confirm'}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="ca-panel is-rest">
            <div className="ca-panel-head"><h2>Waiting in the inbox</h2><button type="button" className="ca-link" onClick={() => onInbox('unread')}>Open inbox</button></div>
            {waiting.length === 0 ? <p className="ca-panel-empty">Everyone has been answered.</p> : (
              <ul className="ca-rows">
                {waiting.slice(0, 6).map((w) => (
                  <li key={w.id}>
                    <button type="button" onClick={() => onOpenChat(w.id)}>
                      <span className="ca-rows-main"><strong dir="auto">{w.name}</strong><small dir="auto">{w.text}</small></span>
                      <span className="ca-rows-side"><small>{w.ago}</small><span className="ca-badge">{w.unread}</span></span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          {showBranches && (
            <div className="ca-panel is-full">
              <div className="ca-panel-head"><h2>Branches</h2><span className="ca-muted ca-small">New customers: last {days} days</span></div>
              <div className="ca-panel-scroll">
                <table className="ca-table ca-branch-table">
                  <thead><tr><th>Branch</th><th>New customers</th><th>All customers</th><th>Open chats</th><th>Upcoming appointments</th><th>Staff online</th></tr></thead>
                  <tbody>
                    {[...BRANCHES, { value: '', label: 'No branch yet' }].map((b) => (
                      <tr key={b.value}>
                        <td><strong>{b.label}</strong></td>
                        <td>{count((c) => branchOf(c.clinic) === b.value)}</td>
                        <td>{contacts.filter((c) => branchOf(c.clinic) === b.value).length}</td>
                        <td>{openChats.filter((c) => branchOf(c) === b.value).length}</td>
                        <td>{upcoming.filter((a) => branchOf(a.contact.clinic) === b.value).length}</td>
                        <td>{b.value ? branchStaff.filter((s) => s === b.value).length : '–'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

const reducedMotion = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const axisText = { color: MUTED, fontFamily: FONT, fontSize: 12.5 };

/** New customers per day or week: one line, or one for each branch for the admin. */
function NewCustomers({ bars, series }: { bars: { key: string; label: string; value: number }[]; series: { name: string; color: string; data: number[] }[] }) {
  const option = useMemo(() => ({
    animation: !reducedMotion(), textStyle: { fontFamily: FONT },
    grid: { left: 4, right: 8, top: 14, bottom: 4, containLabel: true },
    tooltip: {
      ...TOOLTIP, trigger: 'axis', axisPointer: { type: 'line', lineStyle: { color: '#9DB4B2', type: 'solid' } },
      formatter: (rows: { dataIndex: number; seriesName: string; value: number; marker: string }[]) => {
        const b = bars[rows[0].dataIndex];
        const parts = series.length > 1 ? rows.filter((r) => r.value).map((r) => `<br>${r.marker}${r.seriesName} <b>${r.value}</b>`).join('') : '';
        return `${b.label}<br><b>${b.value} new ${b.value === 1 ? 'customer' : 'customers'}</b>${parts}`;
      },
    },
    xAxis: { type: 'category', boundaryGap: false, data: bars.map((b) => short(b.key)), axisTick: { show: false }, axisLine: { lineStyle: { color: '#C9D8D6' } }, axisLabel: { ...axisText, hideOverlap: true } },
    yAxis: { type: 'value', minInterval: 1, max: (v: { max: number }) => Math.max(4, v.max), axisLabel: axisText, splitLine: { lineStyle: { color: LINE } } },
    series: series.map((x) => ({
      name: x.name, type: 'line', data: x.data, smooth: 0.35, smoothMonotone: 'x',
      symbol: 'circle', symbolSize: 8, showSymbol: bars.length <= 14,
      lineStyle: { color: x.color, width: 2.5 }, itemStyle: { color: x.color, borderColor: '#fff', borderWidth: 2 },
      // A soft fill under the line, fading to nothing.
      areaStyle: { color: { type: 'linear', x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: `${x.color}${series.length > 1 ? '26' : '40'}` }, { offset: 1, color: `${x.color}00` }] } },
    })),
  }), [bars, series]);
  return (
    <>
      <Chart option={option} height={250} label={`New customers. ${bars.filter((b) => b.value).map((b) => `${b.label}: ${b.value}`).join(', ') || 'None in this period'}`} />
      {series.length > 1 && <ul className="ca-legend">{series.map((x) => <li key={x.name}><i style={{ background: x.color }} />{x.name} <strong>{x.data.reduce((n, v) => n + v, 0)}</strong></li>)}</ul>}
    </>
  );
}

/** Horizontal bars with the value at the end. One colour: the length is the message. */
function RankBars({ rows, height, onPick }: { rows: { label: string; value: number }[]; height: number; onPick?: (i: number) => void }) {
  const option = useMemo(() => ({
    animation: !reducedMotion(), textStyle: { fontFamily: FONT },
    grid: { left: 2, right: 40, top: 2, bottom: 2, containLabel: true },
    tooltip: { ...TOOLTIP, formatter: (p: { name: string; value: number }) => `${p.name.replace(/</g, '&lt;')}<br><b>${p.value} ${p.value === 1 ? 'customer' : 'customers'}</b>` },
    xAxis: { type: 'value', show: false, max: (v: { max: number }) => Math.max(1, v.max) },
    yAxis: { type: 'category', inverse: true, data: rows.map((r) => r.label), axisLine: { show: false }, axisTick: { show: false }, axisLabel: { ...axisText, color: INK, fontSize: 13.5, lineHeight: 16, width: 150, overflow: 'break' } },
    series: [{
      type: 'bar', data: rows.map((r) => r.value), barWidth: 16, cursor: onPick ? 'pointer' : 'default',
      itemStyle: { color: COLORS[0], borderRadius: [0, 5, 5, 0] },
      showBackground: true, backgroundStyle: { color: '#F1F7F6', borderRadius: 5 },
      label: { show: true, position: 'right', color: INK, fontFamily: FONT, fontSize: 14, fontWeight: 700 },
    }],
  }), [rows, onPick]);
  return <Chart option={option} height={height} onPick={onPick} label={rows.map((r) => `${r.label}: ${r.value}`).join(', ')} />;
}

/** Share of each way customers arrive, with the total in the middle. The list beside it has the numbers. */
function SourceRing({ rows }: { rows: { label: string; value: number; color: string }[] }) {
  const total = rows.reduce((n, r) => n + r.value, 0);
  const option = useMemo(() => ({
    animation: !reducedMotion(), textStyle: { fontFamily: FONT },
    tooltip: { ...TOOLTIP, formatter: (p: { name: string; value: number; percent: number }) => `${p.name}<br><b>${p.value}</b> (${Math.round(p.percent)}%)` },
    series: [{
      type: 'pie', radius: ['66%', '94%'], padAngle: rows.filter((r) => r.value).length > 1 ? 2 : 0, label: { show: false }, labelLine: { show: false },
      itemStyle: { borderRadius: 5 }, emphasis: { scaleSize: 3 },
      data: rows.filter((r) => r.value).map((r) => ({ name: r.label, value: r.value, itemStyle: { color: r.color } })),
    }],
  }), [rows]);
  return (
    <div className="ca-ring">
      <div className="ca-ring-chart">
        <Chart option={option} height={170} label={rows.map((r) => `${r.label}: ${r.value}`).join(', ')} />
        <p aria-hidden="true"><strong>{total}</strong><span>{total === 1 ? 'customer' : 'customers'}</span></p>
      </div>
      <ul>
        {rows.map((r) => <li key={r.label}><i style={{ background: r.color }} /><span>{r.label}</span><strong>{r.value}</strong></li>)}
      </ul>
    </div>
  );
}
