import { clinicsData } from '@/data/clinics';
import { bookingDay, dubaiToday, slotLabel, time24 } from './appointments';
import type { Contact } from './CrmView';

/** Branch, appointment and export helpers shared by the sections of the staff console. */

// ---------------------------------------------------------------- branches
export const BRANCHES = clinicsData.map((c) => ({ value: c.area.en, label: c.area.en }));
export const branchLabel = (b?: string) => b || 'All branches';
/** Branch of a chat or contact ('' when none was given). Website bookings store "Name (area)", chats the area only. */
export const branchOf = (clinic?: string) => BRANCHES.find((b) => clinic?.includes(b.value))?.value || '';
/** Branch filter values: '' = all, NO_BRANCH = records without one, otherwise a branch. */
export const NO_BRANCH = 'none';
export const inBranch = (filter: string, clinic?: string) =>
  !filter || (filter === NO_BRANCH ? !branchOf(clinic) : branchOf(clinic) === filter);

// ---------------------------------------------------------------- roles
/** Roles at the clinic. "Admin" manages everything; the others have the same access, limited to their branch. */
export const JOBS = [
  { value: 'receptionist', label: 'Receptionist', hint: 'Chats, calls and appointments' },
  { value: 'manager', label: 'Branch manager', hint: 'Runs the branch' },
  { value: 'coordinator', label: 'Patient coordinator', hint: 'Follow-ups and treatment plans' },
  { value: 'dentist', label: 'Dentist', hint: 'General dentistry' },
  { value: 'orthodontist', label: 'Orthodontist', hint: 'Braces and aligners' },
  { value: 'specialist', label: 'Dental specialist', hint: 'Implants, root canals, gums, children' },
  { value: 'hygienist', label: 'Dental hygienist', hint: 'Cleaning and prevention' },
  { value: 'assistant', label: 'Dental assistant', hint: 'Helps the dentist' },
  { value: 'gp', label: 'General practitioner', hint: 'Family doctor' },
  { value: 'nurse', label: 'Nurse', hint: 'Care and blood samples' },
  { value: 'lab', label: 'Lab technician', hint: 'Blood tests' },
  { value: 'accounts', label: 'Billing and insurance', hint: 'Payments and approvals' },
  { value: 'marketing', label: 'Marketing', hint: 'Enquiries and campaigns' },
];
export const roleLabel = (s: { role: string; job?: string }) => (s.role === 'owner' ? 'Admin' : JOBS.find((j) => j.value === s.job)?.label || 'Staff');

// ---------------------------------------------------------------- appointments
export type ChatBooking = { date: string; time: string; status: 'requested' | 'confirmed' | 'cancelled' };
export type Appointment = { contact: Contact; date: string; time: string; state: 'requested' | 'confirmed' };

/** Accepted by staff? Requests from the booking form and the chat wait until someone does. */
export function isAccepted(c: Contact, b?: ChatBooking) {
  if (!c.appointment) return false;
  if (b && b.date === c.appointment.date && b.time === c.appointment.time) return b.status === 'confirmed';
  if (typeof c.appointment.confirmed === 'boolean') return c.appointment.confirmed;
  if (c.formPending && c.lastForm === 'booking') return false; // saved before "confirmed" existed
  return c.status === 'booked' || c.status === 'visited';
}

/** Every contact's current appointment, soonest first. `bookings`: the booking of each chat, by chat id. */
export function appointmentsOf(contacts: Contact[], bookings: Record<string, ChatBooking | undefined>): Appointment[] {
  return contacts
    .filter((c) => c.appointment?.date && c.status !== 'lost')
    .map((contact) => {
      const { date } = contact.appointment!;
      const time = time24(contact.appointment!.time);
      const confirmed = isAccepted(contact, contact.conversationId ? bookings[contact.conversationId] : undefined);
      return { contact, date, time, state: confirmed ? 'confirmed' as const : 'requested' as const };
    })
    .sort((a, b) => (`${a.date} ${a.time}` < `${b.date} ${b.time}` ? -1 : 1));
}
export const timeLabel = (t: string) => (/^\d{2}:\d{2}$/.test(t) ? slotLabel(t) : t || 'Any time');
export function dayTitle(date: string) {
  const today = dubaiToday();
  const tomorrow = new Date(Date.parse(`${today}T00:00:00Z`) + 86400_000).toISOString().slice(0, 10);
  return date === today ? 'Today' : date === tomorrow ? 'Tomorrow' : bookingDay(date);
}

export const isDue = (c: Contact) => !!c.followUpAt && c.followUpAt <= dubaiToday() && c.status !== 'lost' && c.status !== 'visited';

// ---------------------------------------------------------------- export
export function download(name: string, text: string, type = 'text/plain') {
  const url = URL.createObjectURL(new Blob([text], { type: `${type};charset=utf-8` }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Saves rows as a CSV file that Excel opens directly (with Arabic, Hindi and Malayalam text intact). */
export function downloadCsv(name: string, head: string[], rows: (string | number | null | undefined)[][]) {
  const cell = (v: string | number | null | undefined) => {
    let s = String(v ?? '');
    // Visitors type some of this: never let a cell start a spreadsheet formula. Phone numbers may keep their +.
    if (/^[=@\t\r+-]/.test(s) && !/^[+-]?[\d\s().-]+$/.test(s)) s = `'${s}`;
    return `"${s.replace(/"/g, '""')}"`;
  };
  const text = [head, ...rows].map((r) => r.map(cell).join(',')).join('\r\n');
  download(`noor-${name}-${dubaiToday()}.csv`, `﻿${text}`, 'text/csv');
}
