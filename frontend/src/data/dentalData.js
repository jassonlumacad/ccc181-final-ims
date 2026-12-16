import { getAllAppointments, parseDate } from './appointmentStore';
import { getPatients } from './patientsStore';
import { users } from './mockData';

export const DENTAL_SERVICES = [
  'Simple Tooth Extraction',
  'Mild Oral Prophylaxis',
  'Simple Oral Restoration (Dental Filling)',
];

const PATIENT_TYPES = ['student', 'employee', 'outsider'];
const STAFF_ROLES = ['admin', 'doctor', 'dentist', 'nurse', 'clerk'];

function readRegistered() {
  try {
    return JSON.parse(localStorage.getItem('registeredUsers') || '[]');
  } catch {
    return [];
  }
}

/* Demo accounts + accounts created on the Register page */
export function getAccounts() {
  return [...users, ...readRegistered()];
}

export function accountByEmail(email) {
  const wanted = String(email || '').toLowerCase();
  return getAccounts().find((u) => u.email && u.email.toLowerCase() === wanted) || null;
}

export const isPatientAccount = (u) => !STAFF_ROLES.includes(String(u.role || '').toLowerCase());

/* Handles both "Juan Dela Cruz" and "Dela Cruz, Juan" */
export function nameOf(u, fallback = '') {
  if (!u) return fallback;
  const raw = u.name || [u.firstName, u.lastName].filter(Boolean).join(' ');
  if (!raw) return fallback;
  if (raw.includes(',')) {
    const [last, first] = raw.split(/,(.+)/);
    return `${(first || '').trim()} ${last.trim()}`.trim();
  }
  return raw;
}

export function typeOf(u) {
  const role = String(u?.role || '').toLowerCase();
  if (PATIENT_TYPES.includes(role)) return role;
  const userType = String(u?.userType || '').toLowerCase();
  return PATIENT_TYPES.includes(userType) ? userType : 'student';
}

export const idOf = (u) => u?.studentId || u?.employeeId || u?.idNumber || u?.lrn || '';
export const courseOf = (u) => u?.course || u?.program || u?.department || '';
export const yearOf = (u) => u?.yearLevel || u?.year || '';

export const isDental = (a) => /dental/i.test(String(a.purpose || '')) || /dental/i.test(String(a.service || ''));

export function getDentalAppointments() {
  return getAllAppointments().filter(isDental);
}

/* "8:00-8:30 AM" -> 480. Also copes with slots saved without AM/PM, like "11:00-11:30". */
export function slotStart(t) {
  const m = /^(\d{1,2}):(\d{2})/.exec(String(t).trim());
  if (!m) return 0;
  let h = Number(m[1]);
  const min = Number(m[2]);
  const pm = /PM/i.test(t);
  const am = /AM/i.test(t);
  if (pm && h !== 12) h += 12;
  else if (am && h === 12) h = 0;
  else if (!pm && !am && h < 7) h += 12;
  return h * 60 + min;
}

/* A number you can sort appointments by (date + time) */
export function stampOf(a) {
  const d = parseDate(a.date);
  return (d ? d.getTime() : 0) + slotStart(a.time) * 60000;
}

/* The infirmary's record of a patient (allergies, blood type...) */
export function recordOf(email) {
  const wanted = String(email || '').toLowerCase();
  const found = getPatients().find((x) => x.email && x.email.toLowerCase() === wanted) || {};
  const acc = accountByEmail(email) || {};
  const record = { ...found };
  // Fall back to the medical details saved on the account itself
  ['bloodType', 'allergies', 'existingConditions', 'medications', 'healthHistory'].forEach((k) => {
    if (!record[k] && acc[k]) record[k] = acc[k];
  });
  return record;
}

/* What the patient saved on their own Health Profile page */
export function savedProfile(email) {
  try {
    return JSON.parse(localStorage.getItem(`healthProfile:${String(email || '').toLowerCase()}`)) || {};
  } catch {
    return {};
  }
}

export function ageOf(birthdate) {
  if (!birthdate) return '';
  const b = new Date(birthdate);
  if (Number.isNaN(b.getTime())) return '';
  const now = new Date();
  let age = now.getFullYear() - b.getFullYear();
  const beforeBirthday =
    now.getMonth() < b.getMonth() || (now.getMonth() === b.getMonth() && now.getDate() < b.getDate());
  if (beforeBirthday) age -= 1;
  return age >= 0 ? String(age) : '';
}