import { myAppointments } from './mockData';

export const DEMO_EMAIL = 'jasson.lumacad@msunaawan.edu.ph';
export const PREFIX = 'appointments:';

export const LOCATION = 'MSU at Naawan Infirmary';
export const TIME_SLOTS = ['8:00-8:30 AM', '8:30-9:00 AM', '9:00-9:30 AM', '9:30-10:00 AM', '10:00-10:30 AM', '10:30-11:00 AM', '11:00-11:30', '11:30-12:00', '1:00-1:30 PM', '1:30-2:00 PM', '2:00-2:30 PM','2:30-3:00 PM','3:00- 3:30 PM','3:30-4:00 PM','4:00-4:30 PM','4:30-5:00 PM' ];
// Demo: these slots always show as "Full", like the Figma
export const FULL_SLOTS = ['8:30 AM', '1:30 PM'];

export function currentEmail() {
  try {
    return JSON.parse(localStorage.getItem('user'))?.email || '';
  } catch {
    return '';
  }
}

export function getAppointments(email = currentEmail()) {
  try {
    const raw = localStorage.getItem(PREFIX + email);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore and fall through to the seed
  }
  const seed = email === DEMO_EMAIL ? myAppointments : [];
  localStorage.setItem(PREFIX + email, JSON.stringify(seed));
  return seed;
}

export function saveAppointments(list, email = currentEmail()) {
  localStorage.setItem(PREFIX + email, JSON.stringify(list));
}

// Every patient's appointments saved in this browser (for the admin side).
// Each item also gets the patient's email, so you know whose it is.
export function getAllAppointments() {
  getAppointments(DEMO_EMAIL); // makes sure the demo account's sample data exists
  const all = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.startsWith(PREFIX)) {
      const email = key.slice(PREFIX.length);
      try {
        JSON.parse(localStorage.getItem(key)).forEach((a) => all.push({ ...a, email }));
      } catch {
        // ignore broken data
      }
    }
  }
  return all;
}

export function formatDate(d) {
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function toTime(a) {
  return new Date(`${a.date} ${a.time}`).getTime();
}

// "1:30 PM" -> 810 (minutes since midnight). Safe to sort with in every browser.
export function timeToMinutes(t) {
  const m = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(String(t).trim());
  if (!m) return 0;
  let hours = parseInt(m[1], 10) % 12;
  if (m[3].toUpperCase() === 'PM') hours += 12;
  return hours * 60 + parseInt(m[2], 10);
}

// Time slots already taken on a date (checks every account in this browser)
export function takenSlots(dateStr) {
  const taken = [...FULL_SLOTS];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.startsWith(PREFIX)) {
      try {
        JSON.parse(localStorage.getItem(key)).forEach((a) => {
          if (a.date === dateStr && a.status !== 'Cancelled') taken.push(a.time);
        });
      } catch {
        // ignore broken data
      }
    }
  }
  return taken;
}

export function nextRef(list) {
  const nums = list
    .map((a) => parseInt(String(a.ref).replace(/\D/g, ''), 10))
    .filter((n) => !Number.isNaN(n));
  const next = Math.max(142, ...nums) + 1;
  return `IMS-${String(next).padStart(4, '0')}`;
}

/* ===== Admin: appointment management helpers ===== */
export const STATUSES = ['Pending', 'Confirmed', 'Completed', 'Cancelled', 'No-Show'];
export const ACTIVE_STATUSES = ['Pending', 'Confirmed'];

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

// "Nov 30, 2026" -> Date (safe in every browser)
export function parseDate(s) {
  const m = /^([A-Za-z]+)\.?\s+(\d{1,2}),\s*(\d{4})$/.exec(String(s).trim());
  if (!m) return null;
  const mi = MONTHS.indexOf(m[1].slice(0, 3).toLowerCase());
  return mi < 0 ? null : new Date(Number(m[3]), mi, Number(m[2]));
}

// "Nov 30, 2026" -> "2026-11-30" (what <input type="date"> uses)
export function toISODate(s) {
  const d = parseDate(s);
  if (!d) return '';
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

// "2026-11-30" -> "Nov 30, 2026"
export function fromISODate(iso) {
  const [y, m, d] = String(iso).split('-').map(Number);
  if (!y || !m || !d) return '';
  return formatDate(new Date(y, m - 1, d));
}

// A number you can sort appointments by (date + time)
export function apptStamp(a) {
  const d = parseDate(a.date);
  return (d ? d.getTime() : 0) + timeToMinutes(a.time) * 60000;
}

// Is this date + time already booked? `self` ({ email, id }) is ignored, so an
// appointment doesn't clash with itself when it is edited.
export function isSlotTaken(dateStr, time, self) {
  if (FULL_SLOTS.includes(time)) return true;
  return getAllAppointments().some(
    (a) =>
      a.date === dateStr &&
      a.time === time &&
      a.status !== 'Cancelled' &&
      !(self && a.email === self.email && a.id === self.id)
  );
}

// Change fields of one patient's appointment (status, date, time, purpose...)
export function updateAppointment(email, id, changes) {
  const list = getAppointments(email).map((a) => (a.id === id ? { ...a, ...changes } : a));
  saveAppointments(list, email);
}

/* Consultation forms, saved per appointment */
const CONSULT_KEY = 'consultations';

function readConsults() {
  try {
    return JSON.parse(localStorage.getItem(CONSULT_KEY) || '{}');
  } catch {
    return {};
  }
}

export function getConsultation(email, id) {
  return readConsults()[`${email}:${id}`] || null;
}

export function saveConsultation(email, id, data) {
  const all = readConsults();
  all[`${email}:${id}`] = data;
  localStorage.setItem(CONSULT_KEY, JSON.stringify(all));
}

/* ===== Nurse: new appointment notifications ===== */
const seenKey = (role) => `${role}SeenAppointments`;

export const apptKey = (a) => `${a.email}:${a.id}`;

function readSeen(role) {
  try {
    const list = JSON.parse(localStorage.getItem(seenKey(role)));
    return Array.isArray(list) ? list : null;
  } catch {
    return null;
  }
}

// Bookings the nurse hasn't opened yet
export function getNewAppointmentKeys(role = 'nurse') {
  const all = getAllAppointments();
  const seen = readSeen(role);
  if (!seen) {
    // First run: treat the existing appointments as already seen
    localStorage.setItem(seenKey(role), JSON.stringify(all.map(apptKey)));
    return new Set();
  }
  const seenSet = new Set(seen);
  return new Set(
    all
      .filter((a) => !a.walkIn && a.status !== 'Cancelled' && a.status !== 'Completed')
      .filter((a) => role !== 'dentist' || String(a.purpose).startsWith('Dental'))
      .map(apptKey)
      .filter((k) => !seenSet.has(k))
  );
}

export function markAppointmentSeen(email, id, role = 'nurse') {
  const key = apptKey({ email, id });
  if (getNewAppointmentKeys(role).has(key)) {
    localStorage.setItem(seenKey(role), JSON.stringify([...readSeen(role), key]));
  }
}
