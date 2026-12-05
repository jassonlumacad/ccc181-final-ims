import { users } from './mockData';

// Finds a patient account (demo accounts + registered accounts) by email
export function findPatient(email) {
  let registered = [];
  try {
    registered = JSON.parse(localStorage.getItem('registeredUsers') || '[]');
  } catch {
    // ignore broken data
  }
  const wanted = String(email).toLowerCase();
  return [...users, ...registered].find((u) => u.email && u.email.toLowerCase() === wanted) || null;
}

// "Last, First M." -> "First M. Last"
export function prettyName(name, fallback) {
  if (!name) return fallback;
  if (name.includes(',')) {
    const [last, rest] = name.split(/,(.+)/);
    return `${rest.trim()} ${last.trim()}`;
  }
  return name;
}

export function patientName(email) {
  return prettyName(findPatient(email)?.name, email);
}