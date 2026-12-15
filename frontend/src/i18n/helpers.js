import { parseDate } from '../data/appointmentStore';

export function localeOf(lang) {
  return lang === 'tl' ? 'fil-PH' : 'en-US';
}

// Translate with a fallback for values that have no translation (course names, custom text...)
export function trOr(t, key, fallback) {
  const v = t(key);
  return v === key ? fallback : v;
}

export function tStatus(t, status) {
  return trOr(t, `status.${String(status).toLowerCase()}`, status);
}

// Handles "Medical Consultation" and "Dental Service - Simple Tooth Extraction".
// Anything else (like a custom "Other" purpose) is shown as typed.
export function tPurpose(t, purpose) {
  const s = String(purpose || '');
  const prefix = 'Dental Service - ';
  if (s.startsWith(prefix)) {
    const svc = s.slice(prefix.length);
    return `${trOr(t, 'purpose.Dental Service', 'Dental Service')} - ${trOr(t, `service.${svc}`, svc)}`;
  }
  return trOr(t, `purpose.${s}`, s);
}

// "Nov 30, 2026" (as saved) -> date in the current language
export function tDate(lang, dateStr) {
  const d = parseDate(dateStr);
  if (!d) return dateStr;
  return d.toLocaleDateString(localeOf(lang), { month: 'short', day: 'numeric', year: 'numeric' });
}