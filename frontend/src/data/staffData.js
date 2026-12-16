import { getAllAppointments } from './appointmentStore';
import { getAccounts, isPatientAccount, isDental } from './dentalData';

/* Saved values stay in English. The text on screen is translated ("purpose.*" keys). */
export const PURPOSES = [
  'Medical Consultation',
  'Follow-up Check-up',
  'Dental Service',
  'Freshman Health Examination',
  'Pre-employment Medical Clearance',
  'Other',
];

export const VISIT_TYPES = ['Walk-in', 'Emergency'];
export const VISIT_KEY = { 'Walk-in': 'ck.visit.walkin', Emergency: 'ck.visit.emergency' };

/* Every patient account (demo + registered), one row per email */
export function getPatientAccounts() {
  const seen = new Set();
  return getAccounts().filter((u) => {
    if (!u.email || !isPatientAccount(u)) return false;
    const key = u.email.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/* Clerk sees every appointment. Dentist sees dental ones only. */
export function scopedAppointments(dentalOnly = false) {
  const all = getAllAppointments();
  return dentalOnly ? all.filter(isDental) : all;
}